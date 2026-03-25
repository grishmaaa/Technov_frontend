/**
 * ChatStudio.tsx
 * 
 * The main chat-based studio page.
 * A collaborative cinematographer — user writes script, AI polishes,
 * and they develop each scene through conversation.
 */

import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { usePipelineChat, ChatMessage as ChatMessageType, Scene, Character } from '@/hooks/usePipelineChat';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Send, Film, Sparkles, Check, RefreshCw, Upload, Play, ChevronRight, MessageSquare, Image as ImageIcon, Video, User, ChevronUp, ChevronDown } from 'lucide-react';
import './ChatStudio.css';

type EditorTab = 'script' | 'characters' | 'ingredients' | 'video';

// --- Scene Card ---

const SceneCard: React.FC<{
    scene: Scene;
    disabled?: boolean;
    onApprove?: (id: string) => void;
    onEdit?: (id: string, num: number) => void;
}> = ({ scene, disabled, onApprove, onEdit }) => {
    const s = scene as any;
    const num = scene.sceneNumber || s.scene_number || (scene.orderIndex !== undefined ? scene.orderIndex + 1 : (s.order_index !== undefined ? s.order_index + 1 : ''));

    return (
        <div className={`scene-card ${scene.approved ? 'scene-card--approved' : ''}`}>
            <div className="scene-card__header">
                <Badge variant={scene.approved ? 'default' : 'outline'} className="scene-card__badge">
                    Scene {num}
                </Badge>
                {scene.title && <span className="scene-card__title">{scene.title}</span>}
                {scene.approved && <Check className="scene-card__check" size={16} />}
            </div>
            <p className="scene-card__prompt">{scene.prompt}</p>
            <div className="scene-card__meta">
                <span>{scene.duration}s</span>
                {scene.camera && <span> • {scene.camera}</span>}
            </div>
            {!scene.approved && (
                <div className="scene-card__actions">
                    <Button
                        size="sm"
                        variant="default"
                        disabled={disabled}
                        onClick={() => onApprove?.(scene.id)}
                    >
                        <Check size={14} /> Approve
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        disabled={disabled}
                        onClick={() => {
                            console.log("Edit clicked for scene:", scene.id, "num:", num);
                            onEdit?.(scene.id, Number(num) || 0);
                        }}
                    >
                        Edit
                    </Button>
                </div>
            )}
        </div>
    );
};

// --- Character Card ---

const CharacterCard: React.FC<{
    character: Character;
    disabled?: boolean;
    onApprove?: (id: string) => void;
    onRegenerate?: (id: string) => void;
}> = ({ character, disabled, onApprove, onRegenerate }) => (
    <div className={`character-card ${character.approved ? 'character-card--approved' : ''}`}>
        {character.portraitUrl ? (
            <img src={character.portraitUrl} alt={character.name} className="character-card__portrait" />
        ) : (
            <div className="character-card__portrait character-card__portrait--placeholder">
                <Sparkles size={24} />
            </div>
        )}
        <div className="character-card__info">
            <h4 className="character-card__name">{character.name}</h4>
            <span className="character-card__role">{character.role}</span>
            <p className="character-card__desc">{character.description}</p>
        </div>
        {!character.approved && (
            <div className="character-card__actions">
                <Button
                    size="sm"
                    variant="default"
                    disabled={disabled}
                    onClick={() => onApprove?.(character.id)}
                >
                    <Check size={14} /> Approve
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    disabled={disabled}
                    onClick={() => onRegenerate?.(character.id)}
                >
                    <RefreshCw size={14} /> Regen
                </Button>
            </div>
        )}
        {character.approved && (
            <div className="character-card__approved-badge">
                <Check size={14} /> Approved
            </div>
        )}
    </div>
);

// --- Ingredients Strip ---

const IngredientsStrip: React.FC<{
    ingredients: { id: string; url: string; state: string; type: string; name: string }[];
    disabled?: boolean;
    onApproveAll?: () => void;
    onRegenerate?: (id: string) => void;
}> = ({ ingredients, disabled, onApproveAll, onRegenerate }) => (
    <div className="ingredients-strip">
        <div className="ingredients-strip__frames">
            {ingredients.map((item) => (
                <div key={item.id} className="ingredients-strip__item">
                    {item.url ? (
                        <img src={item.url} alt={item.name} />
                    ) : (
                        <div className="ingredients-strip__placeholder">
                            <Sparkles size={16} />
                        </div>
                    )}
                    <span className="ingredients-strip__label">{item.name}</span>
                    <Badge variant="outline" className="ingredients-strip__type">
                        {item.type}
                    </Badge>
                    {onRegenerate && (
                        <Button
                            size="sm"
                            variant="ghost"
                            className="ingredients-strip__regen mt-1"
                            disabled={disabled}
                            onClick={() => onRegenerate(item.id)}
                        >
                            <RefreshCw size={12} /> Regen
                        </Button>
                    )}
                </div>
            ))}
        </div>
        {onApproveAll && (
            <Button
                className="ingredients-strip__approve"
                onClick={onApproveAll}
                disabled={disabled}
            >
                <Check size={14} className="mr-2" /> Approve All & Generate Video
            </Button>
        )}
    </div>
);

// --- Video Clip Card ---

const VideoClipCard: React.FC<{
    url: string;
    sceneNumber: number;
}> = ({ url, sceneNumber }) => (
    <div className="video-clip-card">
        <video
            src={url}
            controls
            preload="metadata"
            className="video-clip-card__player"
        />
        <span className="video-clip-card__label">
            {sceneNumber === 0 ? '🎬 Final Video' : `Scene ${sceneNumber}`}
        </span>
    </div>
);

// --- Loading Dots ---

const TypingIndicator: React.FC = () => (
    <div className="typing-indicator">
        <span></span><span></span><span></span>
    </div>
);

// --- Chat Message ---

const ChatMessageBubble: React.FC<{
    message: ChatMessageType;
    disabled?: boolean;
    onApproveScene?: (id: string) => void;
    onApproveAllScenes?: () => void;
    onEditScene?: (sceneId: string, sceneNumber: number) => void;
    onApproveCharacter?: (id: string) => void;
    onRegenerateCharacter?: (id: string) => void;
    onApproveIngredients?: () => void;
    onRegenerateIngredient?: (id: string) => void;
    onGenerateScenes?: () => void;
}> = ({
    message,
    disabled,
    onApproveScene,
    onApproveAllScenes,
    onEditScene,
    onApproveCharacter,
    onRegenerateCharacter,
    onApproveIngredients,
    onRegenerateIngredient,
    onGenerateScenes
}) => {
        const isUser = message.role === 'user';
        const hasUnapprovedScenes = message.scenes?.some(s => !s.approved);

        return (
            <div className={`chat-message ${isUser ? 'chat-message--user' : 'chat-message--ai'}`}>
                {!isUser && (
                    <div className="chat-message__avatar">
                        <Film size={18} />
                    </div>
                )}
                <div className="chat-message__content">
                    {message.isLoading ? (
                        <TypingIndicator />
                    ) : (
                        <>
                            {message.text && <p className="chat-message__text">{message.text}</p>}

                            {/* Embedded Scene Cards */}
                            {message.scenes && message.scenes.length > 0 && (
                                <div className="chat-message__scenes">
                                    {message.scenes.map(scene => (
                                        <SceneCard
                                            key={scene.id}
                                            scene={scene}
                                            disabled={disabled}
                                            onApprove={onApproveScene}
                                            onEdit={onEditScene}
                                        />
                                    ))}
                                    {onApproveAllScenes && hasUnapprovedScenes && (
                                        <Button
                                            className="mt-4 w-full"
                                            onClick={onApproveAllScenes}
                                            disabled={disabled}
                                        >
                                            <Check size={14} className="mr-2" /> Approve All Scenes
                                        </Button>
                                    )}
                                </div>
                            )}

                            {/* Embedded Character Cards */}
                            {message.characters && message.characters.length > 0 && (
                                <div className="chat-message__characters">
                                    {message.characters.map(char => (
                                        <CharacterCard
                                            key={char.id}
                                            character={char}
                                            disabled={disabled}
                                            onApprove={onApproveCharacter}
                                            onRegenerate={onRegenerateCharacter}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* Embedded Ingredients Strip */}
                            {message.ingredients && message.ingredients.length > 0 && (
                                <IngredientsStrip
                                    ingredients={message.ingredients}
                                    disabled={disabled}
                                    onApproveAll={onApproveIngredients}
                                    onRegenerate={onRegenerateIngredient}
                                />
                            )}

                            {/* Embedded Video Clips */}
                            {message.videoClips && message.videoClips.length > 0 && (
                                <div className="chat-message__videos">
                                    {message.videoClips.map((clip, i) => (
                                        <VideoClipCard
                                            key={i}
                                            url={clip.url}
                                            sceneNumber={clip.sceneNumber}
                                        />
                                    ))}
                                </div>
                            )}
                            {onGenerateScenes && !isUser && /generate\s*scenes|ready\s*for\s*production|script\s*is\s*ready/i.test(message.text || '') && (
                                <Button
                                    className="mt-4 w-full bg-primary/20 hover:bg-primary/40 border border-primary/50 text-white font-bold shadow-lg animate-pulse h-12"
                                    onClick={onGenerateScenes}
                                    disabled={disabled}
                                >
                                    <Sparkles size={18} className="mr-2" /> BEGIN CINEMATIC GENERATION
                                </Button>
                            )}
                        </>
                    )}

                    <span className="chat-message__time">
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
            </div>
        );
    };

// --- Main Chat Studio Page ---

const ChatStudio: React.FC = () => {
    const { projectId } = useParams<{ projectId: string }>();
    const [editorTab, setEditorTab] = useState<EditorTab>('script');
    const [isMinimized, setIsMinimized] = useState(false);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const [userPlan, setUserPlan] = useState<string>('free');
    const {
        messages,
        projectTitle,
        stage,
        scenes,
        characters,
        ingredients,
        isProcessing,
        isHydrating,
        error: pipelineError,
        scrollRef,
        sendMessage,
        approveScene,
        approveAllScenes,
        editScene,
        approveCharacter,
        regenerateCharacter,
        regenerateIngredient,
        approveIngredientsAndGenerate,
    } = usePipelineChat(projectId || '');

    useEffect(() => {
        const fetchPlan = async () => {
            try {
                const res = await api.get('/auth/me');
                setUserPlan(res.data.plan);
            } catch (e) {
                console.error("Failed to fetch plan in studio", e);
            }
        };
        fetchPlan();
    }, []);

    const [inputValue, setInputValue] = useState('');

    // Automatically switch tabs based on pipeline progress
    useEffect(() => {
        if (stage === 'characters-generating' || stage === 'characters-review') setEditorTab('characters');
        if (stage === 'ingredients-generating' || stage === 'ingredients-review') setEditorTab('ingredients');
        if (stage === 'video-generating' || stage === 'complete') setEditorTab('video');
    }, [stage]);

    // Auto-scroll
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
        }
    }, [inputValue]);

    const handleSend = async () => {
        if (!inputValue.trim() || isProcessing) return;
        const text = inputValue;
        setInputValue('');
        await sendMessage(text);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleEditScene = (sceneId: string, sceneNumber: number) => {
        setInputValue(`@scene ${sceneNumber} `);
        setTimeout(() => {
            textareaRef.current?.focus();
            // Move cursor to end
            if (textareaRef.current) {
                textareaRef.current.selectionStart = textareaRef.current.value.length;
                textareaRef.current.selectionEnd = textareaRef.current.value.length;
            }
        }, 100);
    };
    const getPlaceholder = () => {
        switch (stage) {
            case 'idle': return 'Paste your script or describe your story...';
            case 'script-review': return 'Type @scene [number] to edit a scene, or approve scenes above...';
            case 'characters-review': return 'Type @char [number] or [name] to edit, or approve characters above...';
            case 'ingredients-review': return 'Review world ingredients above and approve to start video generation...';
            case 'video-generating': return 'Video generation in progress — clips will appear as they finish...';
            case 'complete': return 'Your video is ready! 🎬';
            default: return 'Type a message...';
        }
    };

    return (
        <div className="chat-studio">
            {/* Top Navigation Pill */}
            <div className="chat-studio__top-nav">
                <div className="chat-studio__nav-pill">
                    <button
                        className={`nav-pill__item ${editorTab === 'script' ? 'active' : ''}`}
                        onClick={() => setEditorTab('script')}
                    >
                        <Film size={16} /> Script
                    </button>
                    <button
                        className={`nav-pill__item ${editorTab === 'characters' ? 'active' : ''}`}
                        onClick={() => setEditorTab('characters')}
                    >
                        <User size={16} /> Characters
                    </button>
                    <button
                        className={`nav-pill__item ${editorTab === 'ingredients' ? 'active' : ''}`}
                        onClick={() => setEditorTab('ingredients')}
                    >
                        <ImageIcon size={16} /> Ingredients
                    </button>
                    <button
                        className={`nav-pill__item ${editorTab === 'video' ? 'active' : ''}`}
                        onClick={() => setEditorTab('video')}
                    >
                        <Video size={16} /> Video
                    </button>
                </div>
                {stage !== 'idle' && (
                    <Badge variant="outline" className="chat-studio__stage-badge absolute right-6 top-6">
                        {stage.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Badge>
                )}
            </div>

            {/* Main Background Canvas */}
            <div className="chat-studio__canvas pb-48 px-6 pt-24 overflow-y-auto w-full h-full flex flex-col items-center">

                {editorTab === 'script' && (
                    <div className="canvas-content max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                        {scenes.length === 0 ? (
                            <div className="col-span-full text-center text-muted-foreground mt-20">
                                <Sparkles size={48} className="mx-auto mb-4 opacity-20" />
                                <h2>Your Cinematic Director</h2>
                                <p>Describe your story in the chat below to begin building scenes.</p>
                                {messages.length > 0 && !isProcessing && (
                                    <Button
                                        className="mt-6"
                                        onClick={() => sendMessage("Generate Scenes")}
                                        disabled={userPlan === 'free'}
                                    >
                                        <Sparkles size={16} className="mr-2" /> Generate Scenes from Chat
                                    </Button>
                                )}
                            </div>
                        ) : (
                            scenes.map(scene => (
                                <SceneCard
                                    key={scene.id}
                                    scene={scene}
                                    disabled={userPlan === 'free'}
                                    onApprove={approveScene}
                                    onEdit={handleEditScene}
                                />
                            ))
                        )}
                        {/* Approve All bar for Script */}
                        {stage === 'script-review' && scenes.length > 0 && scenes.every(s => s.approved) && (
                            <div className="col-span-full mt-8 p-4 bg-primary/10 rounded-lg flex justify-between items-center border border-primary/20">
                                <span>All {scenes.length} scenes approved!</span>
                                <Button
                                    onClick={approveAllScenes}
                                    disabled={isProcessing || userPlan === 'free'}
                                >
                                    Generate Characters <ChevronRight size={16} className="ml-2" />
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                {editorTab === 'characters' && (
                    <div className="canvas-content max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                        {characters.length === 0 ? (
                            <div className="col-span-full text-center text-muted-foreground mt-20">
                                <p>Characters will appear here once the script is approved.</p>
                            </div>
                        ) : (
                            characters.map(char => (
                                <CharacterCard
                                    key={char.id}
                                    character={char}
                                    disabled={userPlan === 'free'}
                                    onApprove={approveCharacter}
                                    onRegenerate={(id) => regenerateCharacter(id)}
                                />
                            ))
                        )}
                    </div>
                )}

                {editorTab === 'ingredients' && (
                    <div className="canvas-content max-w-5xl w-full">
                        {ingredients.length === 0 ? (
                            <div className="text-center text-muted-foreground mt-20">
                                <p>World ingredients (Locations & Props) will appear here once generated.</p>
                            </div>
                        ) : (
                            <IngredientsStrip
                                ingredients={ingredients}
                                disabled={userPlan === 'free'}
                                onApproveAll={approveIngredientsAndGenerate}
                                onRegenerate={regenerateIngredient}
                            />
                        )}
                    </div>
                )}

                {editorTab === 'video' && (
                    <div className="canvas-content max-w-4xl w-full flex flex-col gap-6">
                        {scenes.filter(s => s.videoUrl).length === 0 && stage !== 'complete' ? (
                            <div className="text-center text-muted-foreground mt-20">
                                <p>Video clips will stream here as they render...</p>
                            </div>
                        ) : (
                            <>
                                {stage === 'complete' && scenes.filter(s => s.videoUrl).length > 1 && (
                                    <div className="col-span-full mb-8">
                                        <h3 className="text-xl font-bold mb-4">Final Master</h3>
                                        <VideoClipCard url={scenes[scenes.length - 1].videoUrl!} sceneNumber={0} />
                                    </div>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {scenes.filter(s => s.videoUrl).map(s => (
                                        <VideoClipCard
                                            key={s.id}
                                            url={s.videoUrl!}
                                            sceneNumber={s.sceneNumber}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Floating Command Island */}
            <div className={`chat-studio__island ${isMinimized ? 'chat-studio__island--minimized' : ''}`}>
                {!isMinimized && (
                    <Button
                        variant="ghost"
                        size="icon"
                        className="chat-studio__island-toggle"
                        onClick={() => setIsMinimized(true)}
                    >
                        <ChevronDown size={20} />
                    </Button>
                )}

                {!isMinimized && (
                    <ScrollArea className="chat-studio__messages">
                        {isHydrating ? (
                            <div className="chat-studio__loading p-4">
                                <Skeleton className="h-10 w-3/4 mb-4" />
                                <Skeleton className="h-16 w-1/2 ml-auto" />
                            </div>
                        ) : (
                            messages.map(msg => (
                                <ChatMessageBubble
                                    key={msg.id}
                                    message={msg}
                                    disabled={userPlan === 'free'}
                                    onApproveScene={approveScene}
                                    onApproveAllScenes={approveAllScenes}
                                    onEditScene={handleEditScene}
                                    onApproveCharacter={approveCharacter}
                                    onRegenerateCharacter={regenerateCharacter}
                                    onApproveIngredients={approveIngredientsAndGenerate}
                                    onRegenerateIngredient={regenerateIngredient}
                                    onGenerateScenes={() => sendMessage("Generate Scenes")}
                                />
                            ))
                        )}
                        <div ref={bottomRef} />
                    </ScrollArea>
                )}

                {/* Input Area */}
                <div
                    className="chat-studio__input-bar"
                    onClick={() => isMinimized && setIsMinimized(false)}
                >
                    {isMinimized && (
                        <div
                            className="absolute inset-0 z-10 cursor-pointer hover:bg-white/5 transition-colors rounded-3xl"
                            onClick={(e) => { e.stopPropagation(); setIsMinimized(false); }}
                        />
                    )}
                    <Textarea
                        ref={textareaRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={userPlan === 'free' ? "Subscription required to use the AI Pipeline" : (isMinimized ? "Click anywhere here to expand chat..." : getPlaceholder())}
                        disabled={isProcessing || stage === 'video-generating' || userPlan === 'free'}
                        className="chat-studio__textarea"
                        rows={1}
                    />
                    <Button
                        onClick={isMinimized ? () => setIsMinimized(false) : handleSend}
                        disabled={((!inputValue.trim() || isProcessing) && !isMinimized) || (userPlan === 'free' && !isMinimized)}
                        className="chat-studio__send-btn"
                        size="icon"
                        style={{ zIndex: 20 }}
                    >
                        {isMinimized ? <ChevronUp size={18} /> : <Send size={18} />}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ChatStudio;
