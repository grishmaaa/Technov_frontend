/**
 * usePipelineChat.ts
 * 
 * Custom hook managing the chat-based pipeline state.
 * Handles: message thread, API calls to pipeline endpoints, 
 * Socket.IO real-time updates, and stage transitions.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { api } from '@/lib/api';
import { useSocket } from '@/contexts/SocketContext';
import { eventBus, EVENTS } from '@/lib/events';

// --- Types ---

export type MessageRole = 'user' | 'ai' | 'system';
export type PipelineStage =
    | 'idle'
    | 'ideation'
    | 'script-generating'
    | 'script-review'
    | 'characters-generating'
    | 'characters-review'
    | 'ingredients-generating'
    | 'ingredients-review'
    | 'video-generating'
    | 'post-processing' // Assembling video
    | 'editor'          // Stage 6 UI state for the Video Agent
    | 'complete';

export interface Scene {
    id: string;
    sceneNumber: number;
    orderIndex?: number;
    title: string;
    description: string;
    prompt: string;
    duration: number;
    camera?: string;
    lighting?: string;
    mood?: string;
    audio?: string;
    approved: boolean;
    ingredientUrl?: string;
    ingredientApproved?: boolean;
    videoUrl?: string;
}

export interface Character {
    id: string;
    name: string;
    role: string;
    description: string;
    portraitUrl?: string;
    approved: boolean;
}

export interface ChatMessage {
    id: string;
    role: MessageRole;
    text: string;
    timestamp: Date;
    // Embedded media/cards
    scenes?: Scene[];
    characters?: Character[];
    ingredients?: { id: string; url: string; state: string; type: string; name: string }[];
    videoClips?: { sceneId: string; url: string; sceneNumber: number }[];
    // Loading state for AI messages
    isLoading?: boolean;
}

export interface PipelineChatState {
    messages: ChatMessage[];
    stage: PipelineStage;
    projectId: string | null;
    scenes: Scene[];
    characters: Character[];
    worldLock?: string;
    characterLock?: string;
    isProcessing: boolean;
    error: string | null;
}

// --- Helper ---

// Filter out background/faceless characters that should not be shown in the UI
const FACELESS_KEYWORDS = ['faceless', 'never seen', 'helmet', 'obscure', 'shadow', 'masked', 'hidden face'];
const filterVisualLeads = (chars: Character[]): Character[] => {
    return chars.filter(c => {
        // If the backend explicitly marked them, respect it
        if ((c as any).is_visual_lead === false) return false;
        // Vibe Check: scan role + description for faceless indicators
        const text = `${c.role || ''} ${c.description || ''}`.toLowerCase();
        return !FACELESS_KEYWORDS.some(kw => text.includes(kw));
    });
};

let msgCounter = 0;
const genId = () => `msg-${Date.now()}-${++msgCounter}`;

// --- Hook ---

export const usePipelineChat = (projectId: string) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [projectTitle, setProjectTitle] = useState<string>('Studio');
    const [stage, setStage] = useState<PipelineStage>('idle');
    const [scenes, setScenes] = useState<Scene[]>([]);
    const [characters, setCharacters] = useState<Character[]>([]);
    const [ingredients, setIngredients] = useState<{ id: string; url: string; state: string; type: string; name: string }[]>([]);
    const [worldLock, setWorldLock] = useState<string | undefined>(undefined);
    const [characterLock, setCharacterLock] = useState<string | undefined>(undefined);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isHydrating, setIsHydrating] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const { socket } = useSocket();

    // Auto-scroll to bottom when new messages appear
    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // 1. Fetch project data and hydrate history on mount
    useEffect(() => {
        if (!projectId) return;

        const loadProject = async () => {
            setIsHydrating(true);
            try {
                const { data } = await api.get(`/projects/${projectId}`);

                // Set core state
                setProjectTitle(data.title || 'Studio');
                setScenes(data.scenes || []);
                setCharacters(filterVisualLeads(data.characters || []));
                setIngredients(data.assets || []);
                setWorldLock(data.metadata?.worldLock);
                setCharacterLock(data.metadata?.characterLock);

                // Map DB states to UI stages
                const dbState = data.state?.toUpperCase();
                if (!dbState || dbState === 'CREATED' || dbState === 'DRAFT') {
                    setStage('ideation');
                } else if (dbState === 'SCRIPT_GENERATED' || dbState === 'SCRIPT_REVIEW') {
                    setStage('script-review');
                } else if (dbState === 'SCENES_GENERATED' || dbState === 'CHARACTERS_GENERATING') {
                    setStage('characters-generating');
                } else if (dbState === 'CHARACTERS_TO_REVIEW' || dbState === 'CHARACTERS_GENERATED') {
                    setStage('characters-review');
                } else if (dbState === 'CHARACTERS_APPROVED' || dbState === 'WORLD_ASSETS_GENERATING') {
                    setStage('ingredients-generating');
                } else if (dbState === 'WORLD_ASSETS_GENERATED' || dbState === 'WORLD_ASSETS_REVIEW') {
                    setStage('ingredients-review');
                } else if (dbState === 'WORLD_ASSETS_APPROVED' || dbState === 'VIDEO_GENERATION') {
                    setStage('video-generating');
                } else if (dbState === 'POST_PROCESSING') {
                    setStage('post-processing');
                } else if (dbState === 'COMPLETED' || dbState === 'COMPLETE') {
                    setStage('editor'); // The Video Agent stage
                } else {
                    setStage('script-review');
                }

                // Reconstruct messages
                const history: ChatMessage[] = [];
                const baseTimestamp = new Date(data.createdAt || Date.now());

                // 1. Check for stored chat history in metadata
                const storedHistory = data.metadata?.chatHistory;

                if (Array.isArray(storedHistory) && storedHistory.length > 0) {
                    storedHistory.forEach((msg: any, idx: number) => {
                        history.push({
                            id: `msg-hydrated-${idx}`,
                            role: msg.role,
                            text: msg.text,
                            timestamp: new Date(baseTimestamp.getTime() + (idx * 1000)),
                            // Attach context if it's the last AI message of a certain stage
                            ...(idx === storedHistory.length - 1 && msg.role === 'ai' ? {
                                scenes: data.scenes,
                                characters: data.characters,
                                ingredients: data.assets,
                                videoClips: data.scenes
                                    .filter((s: any) => s.videoUrl)
                                    .map((s: any) => ({
                                        sceneId: s.id,
                                        url: s.videoUrl,
                                        sceneNumber: s.sceneNumber || (data.scenes.indexOf(s) + 1)
                                    }))
                            } : {})
                        });
                    });
                } else {
                    // Fallback to original synthetic hydration if no history exists
                    if (data.story) {
                        history.push({
                            id: 'msg-original-story',
                            role: 'user',
                            text: data.story,
                            timestamp: baseTimestamp
                        });
                    }

                    if (data.scenes && data.scenes.length > 0) {
                        history.push({
                            id: 'msg-scenes-hydrated',
                            role: 'ai',
                            text: `Welcome back! Here's the cinematic breakdown for your script — ${data.scenes.length} scenes.`,
                            timestamp: new Date(baseTimestamp.getTime() + 1000),
                            scenes: data.scenes
                        });
                    }
                }

                // Append video progress if not already covered or if final is ready
                if (data.finalVideoUrl) {
                    history.push({
                        id: 'msg-final-hydrated',
                        role: 'ai',
                        text: "The final production is ready!",
                        timestamp: new Date(baseTimestamp.getTime() + 5000),
                        videoClips: [{ sceneId: 'final', url: data.finalVideoUrl, sceneNumber: 0 }]
                    });
                }

                setMessages(history);
            } catch (err: any) {
                console.error("Failed to load project:", err);
                setError("Project not found");
            } finally {
                setIsHydrating(false);
            }
        };

        loadProject();
    }, [projectId]);

    // 2. Listen for real-time updates via Socket.IO
    useEffect(() => {
        if (!socket || !projectId) return;

        socket.on(`project:${projectId}`, (data: any) => {
            if (data.type === 'scene-complete') {
                // Progressive reveal — add completed video clip to chat
                addAiMessage(`🎬 Scene ${data.sceneNumber} video ready!`, {
                    videoClips: [{ sceneId: '', url: data.videoUrl, sceneNumber: data.sceneNumber }],
                });
                // Notify sidebar and credits page to update
                eventBus.publish(EVENTS.CREDITS_UPDATED);
            } else if (data.type === 'scene-progress') {
                // Could update a progress indicator
            } else if (data.type === 'final-ready') {
                addAiMessage('✅ Your video is complete! All scenes have been rendered and compiled.', {
                    videoClips: [{ sceneId: 'final', url: data.videoUrl, sceneNumber: 0 }],
                });
                setStage('complete');
                setIsProcessing(false);
                eventBus.publish(EVENTS.CREDITS_UPDATED);
            } else if (data.type === 'error') {
                addAiMessage(`❌ Error: ${data.error}. You can try again.`);
                setIsProcessing(false);
            }
        });

        return () => {
            socket.off(`project:${projectId}`);
        };
    }, [socket, projectId]);

    // --- Message helpers ---

    const addUserMessage = useCallback((text: string) => {
        const msg: ChatMessage = {
            id: genId(),
            role: 'user',
            text,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, msg]);
        return msg;
    }, []);

    const addAiMessage = useCallback((text: string, media?: Partial<ChatMessage>) => {
        const msg: ChatMessage = {
            id: genId(),
            role: 'ai',
            text,
            timestamp: new Date(),
            ...media,
        };
        setMessages(prev => [...prev, msg]);
        return msg;
    }, []);

    const addLoadingMessage = useCallback(() => {
        const msg: ChatMessage = {
            id: genId(),
            role: 'ai',
            text: '',
            timestamp: new Date(),
            isLoading: true,
        };
        setMessages(prev => [...prev, msg]);
        return msg.id;
    }, []);

    const resolveLoadingMessage = useCallback((loadingId: string, text: string, media?: Partial<ChatMessage>) => {
        setMessages(prev => prev.map(m =>
            m.id === loadingId
                ? { ...m, text, isLoading: false, ...media }
                : m
        ));
    }, []);

    // --- Pipeline Actions ---

    /**
     * Stage 0: Conversational Ideation
     * Submits current chat history to let the AI help outline the script.
     */
    const developIdea = useCallback(async (text: string) => {
        // Construct history from current state + the new message
        const chatHistory = messages
            .filter(m => !m.isLoading && !m.text.includes("I'm here to help"))
            .map(m => ({
                role: m.role === 'user' ? 'user' : 'ai',
                text: m.text,
            }));
        chatHistory.push({ role: 'user', text });

        addUserMessage(text);
        setStage('ideation');
        setIsProcessing(true);
        setError(null);

        const loadingId = addLoadingMessage();

        try {
            const { data } = await api.post(`/pipeline/projects/${projectId}/develop`, {
                chatHistory,
            });

            if (data.text.includes('PRODUCTION_TRIGGER')) {
                const finalScript = data.text.replace('PRODUCTION_TRIGGER', '').trim();
                resolveLoadingMessage(loadingId, "Great! Transitioning your script into a cinematic breakdown now...");
                await submitScript(finalScript);
            } else {
                resolveLoadingMessage(loadingId, data.text);
            }
        } catch (err: any) {
            console.error('Failed to develop idea:', err);
            const errorMessage = err.response?.data?.error || 'Failed to process idea';
            setError(errorMessage);
            resolveLoadingMessage(loadingId, `Error: ${errorMessage}. Please try again.`);
        } finally {
            setIsProcessing(false);
        }
    }, [projectId, messages, addUserMessage, addLoadingMessage, resolveLoadingMessage]);

    /**
     * Stage 1: Submit full script for cinematic translation.
     */
    const submitScript = useCallback(async (story: string, visualStyle?: string) => {
        addUserMessage(story);
        setIsProcessing(true);
        setError(null);

        const loadingId = addLoadingMessage();

        try {
            const { data } = await api.post(`/pipeline/projects/${projectId}/generate-script`, {
                story,
                visualStyle: visualStyle || 'cinematic',
            });

            const newScenes: Scene[] = data.scenes.map((s: any) => ({
                ...s,
                approved: false,
            }));

            setScenes(newScenes);
            setStage('script-review');

            resolveLoadingMessage(loadingId,
                `Here's your cinematic breakdown — ${newScenes.length} scenes, directed for maximum visual impact. Review each scene and approve when you're happy, or tell me what to change.`,
                { scenes: newScenes }
            );

            // Update title from AI response and notify sidebar
            if (data.title) setProjectTitle(data.title);
            if (data.worldLock) setWorldLock(data.worldLock);
            if (data.characterLock) setCharacterLock(data.characterLock);

            eventBus.publish(EVENTS.PROJECT_UPDATED);

            // If characters were extracted, store them
            if (data.characters?.length > 0) {
                setCharacters(filterVisualLeads(data.characters.map((c: any) => ({
                    ...c,
                    id: c.id || `char-${Date.now()}-${Math.random()}`,
                    approved: false,
                }))));
            }
        } catch (err: any) {
            const errorMsg = err.response?.data?.details || err.response?.data?.error || err.message;
            resolveLoadingMessage(loadingId, `Something went wrong: ${errorMsg}. Try again?`);
            setError(errorMsg);
        } finally {
            setIsProcessing(false);
        }
    }, [projectId, addUserMessage, addLoadingMessage, resolveLoadingMessage]);

    /**
     * Stage 2: Edit a scene via conversational instruction.
     */
    const editScene = useCallback(async (sceneId: string, instruction: string) => {
        addUserMessage(instruction);
        setIsProcessing(true);

        const loadingId = addLoadingMessage();

        try {
            const { data } = await api.post(`/pipeline/projects/${projectId}/scenes/${sceneId}/edit`, {
                instruction,
            });

            // Update the scene in state
            setScenes(prev => prev.map(s =>
                s.id === sceneId
                    ? { ...s, prompt: data.scene.prompt, description: data.scene.description, approved: false }
                    : s
            ));

            const updatedScene = scenes.find(s => s.id === sceneId);
            resolveLoadingMessage(loadingId,
                `Updated Scene ${updatedScene?.sceneNumber || ''}. ${data.changesMade}`,
                { scenes: [{ ...data.scene, sceneNumber: updatedScene?.sceneNumber, approved: false }] }
            );
        } catch (err: any) {
            resolveLoadingMessage(loadingId, `Failed to edit scene: ${err.response?.data?.error || err.message}`);
        } finally {
            setIsProcessing(false);
        }
    }, [projectId, scenes, addUserMessage, addLoadingMessage, resolveLoadingMessage]);

    /**
     * Approve a single scene.
     */
    const approveScene = useCallback(async (sceneId: string) => {
        try {
            await api.post(`/pipeline/projects/${projectId}/scenes/${sceneId}/approve`);
            setScenes(prev => prev.map(s =>
                s.id === sceneId ? { ...s, approved: true } : s
            ));

            const scene = scenes.find(s => s.id === sceneId);
            addAiMessage(`✅ Scene ${scene?.sceneNumber || ''} approved.`);

            // Check if all approved — notify user but don't auto-trigger
            // The UI shows a "Continue to Characters" button for explicit progression
            const updatedScenes = scenes.map(s => s.id === sceneId ? { ...s, approved: true } : s);
            if (updatedScenes.every(s => s.approved)) {
                addAiMessage('🎬 All scenes approved! Click **Continue to Characters** below to proceed.');
            }
        } catch (err: any) {
            setError(err.message);
        }
    }, [projectId, scenes]);

    /**
     * Approve all scenes → trigger character generation.
     */
    const approveAllScenes = useCallback(async () => {
        setIsProcessing(true);
        const loadingId = addLoadingMessage();

        try {
            await api.post(`/pipeline/projects/${projectId}/scenes/approve-all`);

            // Auto-trigger character generation
            const { data } = await api.post(`/pipeline/projects/${projectId}/characters/generate`);

            if (data.characters?.length > 0) {
                const leads = filterVisualLeads(data.characters);
                setCharacters(leads);
                setStage('characters-review');
                resolveLoadingMessage(loadingId,
                    `I've extracted ${leads.length} characters from your script and generated portrait references. Review each one — approve, regenerate, or upload your own reference photo.`,
                    { characters: leads }
                );
            } else {
                setStage('ingredients-generating');
                resolveLoadingMessage(loadingId, 'No characters detected. Moving to world ingredients generation...');
                await generateIngredients();
            }
        } catch (err: any) {
            resolveLoadingMessage(loadingId, `Failed: ${err.response?.data?.error || err.message}`);
        } finally {
            setIsProcessing(false);
        }
    }, [projectId, addLoadingMessage, resolveLoadingMessage]);

    /**
     * Stage 3: Approve a character.
     */
    const approveCharacter = useCallback(async (charId: string) => {
        try {
            await api.post(`/pipeline/projects/${projectId}/characters/${charId}/approve`);
            setCharacters(prev => prev.map(c =>
                c.id === charId ? { ...c, approved: true } : c
            ));

            const char = characters.find(c => c.id === charId);
            addAiMessage(`✅ ${char?.name || 'Character'} approved.`);

            // Check if all VISIBLE (visual lead) characters are approved
            const updated = characters.map(c => c.id === charId ? { ...c, approved: true } : c);
            if (updated.every(c => c.approved)) {
                await approveAllCharactersAndGenerateIngredients();
            }
        } catch (err: any) {
            setError(err.message);
        }
    }, [projectId, characters]);

    /**
     * Regenerate a character portrait.
     */
    const regenerateCharacter = useCallback(async (charId: string, userPrompt?: string) => {
        setIsProcessing(true);
        const loadingId = addLoadingMessage();

        try {
            const { data } = await api.post(`/pipeline/projects/${projectId}/characters/${charId}/regenerate`, {
                userPrompt,
            });

            setCharacters(prev => prev.map(c =>
                c.id === charId ? { ...c, ...data.character, approved: false } : c
            ));

            resolveLoadingMessage(loadingId, `Regenerated ${data.character.name}. How does this look?`, {
                characters: [data.character],
            });
        } catch (err: any) {
            resolveLoadingMessage(loadingId, `Regeneration failed: ${err.response?.data?.error || err.message}`);
        } finally {
            setIsProcessing(false);
        }
    }, [projectId, addLoadingMessage, resolveLoadingMessage]);

    /**
     * Stage 4: Generate world ingredients.
     */
    const generateIngredients = useCallback(async () => {
        setIsProcessing(true);
        setStage('ingredients-generating');
        const loadingId = addLoadingMessage();

        try {
            const { data } = await api.post(`/pipeline/projects/${projectId}/ingredients/generate`);

            const ingredientsList = data.assets.map((a: any) => ({
                id: a.id,
                url: a.url,
                state: a.state,
                type: a.type,
                name: a.name
            }));

            setIngredients(ingredientsList);
            setStage('ingredients-review');
            resolveLoadingMessage(loadingId,
                `I've generated visual references for your world ingredients. These will ensure your locations and props remain consistent across every clip. Review and approve to proceed to video generation.`,
                { ingredients: ingredientsList }
            );
        } catch (err: any) {
            resolveLoadingMessage(loadingId, `World assets generation failed: ${err.response?.data?.error || err.message}`);
        } finally {
            setIsProcessing(false);
        }
    }, [projectId, addLoadingMessage, resolveLoadingMessage]);

    /**
     * Approve all characters → generate ingredients.
     */
    const approveAllCharactersAndGenerateIngredients = useCallback(async () => {
        setIsProcessing(true);
        try {
            await api.post(`/pipeline/projects/${projectId}/characters/approve-all`);
            // We don't add a loading message here because generateIngredients() adds its own
            await generateIngredients();
        } catch (err: any) {
            setError(err.response?.data?.error || err.message);
            setIsProcessing(false);
        }
    }, [projectId, generateIngredients]);

    /**
     * Regenerate a single ingredient (location/prop) image.
     */
    const regenerateIngredient = useCallback(async (assetId: string) => {
        setIsProcessing(true);
        const loadingId = addLoadingMessage();

        try {
            const { data } = await api.post(`/pipeline/projects/${projectId}/ingredients/${assetId}/regenerate`);

            // Update the ingredient in local state
            setIngredients(prev => prev.map(ing =>
                ing.id === assetId ? { ...ing, url: data.asset.url, state: data.asset.state } : ing
            ));

            const ingredient = ingredients.find(i => i.id === assetId);
            resolveLoadingMessage(loadingId, `🔄 Regenerated ${ingredient?.name || 'ingredient'}. How does the new version look?`);
        } catch (err: any) {
            resolveLoadingMessage(loadingId, `Regeneration failed: ${err.response?.data?.error || err.message}`);
        } finally {
            setIsProcessing(false);
        }
    }, [projectId, ingredients, addLoadingMessage, resolveLoadingMessage]);

    /**
     * Approve ingredients → trigger video generation.
     */
    const approveIngredientsAndGenerate = useCallback(async () => {
        setIsProcessing(true);
        setStage('video-generating');

        const loadingId = addLoadingMessage();

        try {
            await api.post(`/pipeline/projects/${projectId}/ingredients/approve-all`);
            resolveLoadingMessage(loadingId,
                '🎬 All world ingredients approved — video generation is now in progress! Clips will appear here as they finish rendering.'
            );

            // Trigger video generation (this queues the job — results come via Socket.IO)
            await api.post(`/pipeline/projects/${projectId}/generate-video`);

        } catch (err: any) {
            resolveLoadingMessage(loadingId, `Failed to start generation: ${err.response?.data?.error || err.message}`);
            setIsProcessing(false);
        }
    }, [projectId, addLoadingMessage, resolveLoadingMessage]);

    /**
     * Handle free-form user message.
     * Routes to the correct action based on content.
     */
    const sendMessage = useCallback(async (text: string) => {
        const trimmed = text.trim();
        if (!trimmed) return;

        // Detect @scene mentions
        const sceneMatch = trimmed.match(/@scene\s*(\d+)\s*(.*)/i);
        if (sceneMatch && stage === 'script-review') {
            const sceneNum = parseInt(sceneMatch[1]);
            const instruction = sceneMatch[2] || trimmed;
            const scene = scenes.find(s => s.sceneNumber === sceneNum);
            if (scene) {
                await editScene(scene.id, instruction);
                return;
            }
        }

        // Detect @char mentions for regeneration (supports name or index like @char 1, @char1, @character Name)
        const charMatch = trimmed.match(/@char(?:acter)?\s*([a-zA-Z0-9_\-]+)(?:\s+(.*))?/i);
        if (charMatch && stage === 'characters-review') {
            const target = charMatch[1].trim();
            const instruction = charMatch[2]?.trim();

            let char;
            // First check if target is a number (e.g. @char1 or @char 1)
            if (/^\d+$/.test(target)) {
                const idx = parseInt(target, 10) - 1;
                if (idx >= 0 && idx < characters.length) {
                    char = characters[idx];
                }
            } else {
                // Fallback to searching by name
                char = characters.find(c => c.name.toLowerCase().includes(target.toLowerCase()));
            }

            if (char) {
                await regenerateCharacter(char.id, instruction);
                return;
            }
        }

        // Stage 0 / 1 routing: Ideation vs Cinematic Generation
        if (stage === 'idle' || stage === 'ideation') {
            const lowercaseText = trimmed.toLowerCase();
            const shouldGenerate = lowercaseText.includes('generate scenes') ||
                lowercaseText.includes('generate script') ||
                lowercaseText.includes('ready for production') ||
                lowercaseText.includes('generate it') ||
                lowercaseText.includes('approved') ||
                lowercaseText.includes('let\'s go') ||
                lowercaseText.includes('proceed');

            if (trimmed.length > 100) {
                // It's long enough to be an actual script/outline. Launch Stage 1.
                await submitScript(trimmed);
            } else if (shouldGenerate) {
                // Explicit command to transition to Stage 1 using the chat history
                const aiDrafts = messages.filter(m => m.role === 'ai' && !m.isLoading && !m.text.includes("I'm here to help"));
                const lastDraft = aiDrafts.length > 0 ? aiDrafts[aiDrafts.length - 1].text : trimmed;

                addUserMessage(trimmed);
                await submitScript(lastDraft);
            } else {
                // Short idea or conversational reply -> Stage 0 ideation
                await developIdea(trimmed);
            }
            return;
        }

        // General conversational fallback
        addUserMessage(trimmed);
        addAiMessage("I'm here to help! Use @scene [number] to edit a specific scene, or @char [number] to regenerate a character portrait. If you haven't yet, paste a script or chat with me to develop an idea.");
    }, [stage, scenes, characters, messages, submitScript, developIdea, editScene, regenerateCharacter, addUserMessage, addAiMessage]);

    return {
        messages,
        projectTitle,
        stage,
        scenes,
        characters,
        ingredients,
        isProcessing,
        isHydrating,
        error,
        scrollRef,
        // Actions
        sendMessage,
        approveScene,
        approveAllScenes,
        approveCharacter,
        regenerateCharacter,
        regenerateIngredient,
        approveIngredientsAndGenerate,
        // Direct
        submitScript,
        editScene,
    };
};
