/**
 * ChatStudio.tsx
 * 
 * The main chat-based studio page.
 * A collaborative cinematographer — user writes script, AI polishes,
 * and they develop each scene through conversation.
 */

import React, { useState, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { usePipelineChat, ChatMessage as ChatMessageType, Scene, Character } from '@/hooks/usePipelineChat';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Send, Film, Sparkles, Check, RefreshCw, Upload, Play, ChevronRight } from 'lucide-react';
import './ChatStudio.css';

// --- Scene Card ---

const SceneCard: React.FC<{
    scene: Scene;
    onApprove?: (id: string) => void;
    onEdit?: (id: string, num: number) => void;
}> = ({ scene, onApprove, onEdit }) => {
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
                    <Button size="sm" variant="default" onClick={() => onApprove?.(scene.id)}>
                        <Check size={14} /> Approve
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => {
                        console.log("Edit clicked for scene:", scene.id, "num:", num);
                        onEdit?.(scene.id, Number(num) || 0);
                    }}>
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
    onApprove?: (id: string) => void;
    onRegenerate?: (id: string) => void;
}> = ({ character, onApprove, onRegenerate }) => (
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
                <Button size="sm" variant="default" onClick={() => onApprove?.(character.id)}>
                    <Check size={14} /> Approve
                </Button>
                <Button size="sm" variant="ghost" onClick={() => onRegenerate?.(character.id)}>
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

// --- Storyboard Strip ---

const StoryboardStrip: React.FC<{
    frames: { sceneId: string; url: string; approved: boolean }[];
    onApproveAll?: () => void;
}> = ({ frames, onApproveAll }) => (
    <div className="storyboard-strip">
        <div className="storyboard-strip__frames">
            {frames.map((frame, i) => (
                <div key={frame.sceneId} className="storyboard-strip__frame">
                    <img src={frame.url} alt={`Scene ${i + 1}`} />
                    <span className="storyboard-strip__label">Scene {i + 1}</span>
                </div>
            ))}
        </div>
        {onApproveAll && (
            <Button className="storyboard-strip__approve" onClick={onApproveAll}>
                <Check size={14} /> Approve All & Generate Video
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
    onApproveScene?: (id: string) => void;
    onEditScene?: (sceneId: string, sceneNumber: number) => void;
    onApproveCharacter?: (id: string) => void;
    onRegenerateCharacter?: (id: string) => void;
    onApproveStoryboard?: () => void;
}> = ({ message, onApproveScene, onEditScene, onApproveCharacter, onRegenerateCharacter, onApproveStoryboard }) => {
    const isUser = message.role === 'user';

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
                                        onApprove={onApproveScene}
                                        onEdit={onEditScene}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Embedded Character Cards */}
                        {message.characters && message.characters.length > 0 && (
                            <div className="chat-message__characters">
                                {message.characters.map(char => (
                                    <CharacterCard
                                        key={char.id}
                                        character={char}
                                        onApprove={onApproveCharacter}
                                        onRegenerate={onRegenerateCharacter}
                                    />
                                ))}
                            </div>
                        )}

                        {/* Embedded Storyboard Strip */}
                        {message.storyboardFrames && message.storyboardFrames.length > 0 && (
                            <StoryboardStrip
                                frames={message.storyboardFrames}
                                onApproveAll={onApproveStoryboard}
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
    const [inputValue, setInputValue] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);

    const {
        messages,
        projectTitle,
        stage,
        scenes,
        isProcessing,
        isHydrating,
        sendMessage,
        approveScene,
        approveCharacter,
        regenerateCharacter,
        approveStoryboardAndGenerate,
    } = usePipelineChat(projectId || '');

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
            case 'characters-review': return 'Type @character [name] to regenerate, or approve characters above...';
            case 'storyboard-review': return 'Review storyboard frames above and approve to start video generation...';
            case 'video-generating': return 'Video generation in progress — clips will appear as they finish...';
            case 'complete': return 'Your video is ready! 🎬';
            default: return 'Type a message...';
        }
    };

    return (
        <div className="chat-studio">
            {/* Header */}
            <div className="chat-studio__header">
                <Film size={20} />
                <h1>{projectTitle}</h1>
                {stage !== 'idle' && (
                    <Badge variant="outline" className="chat-studio__stage-badge">
                        {stage.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Badge>
                )}
            </div>

            {/* Message Thread */}
            <ScrollArea className="chat-studio__messages">
                {isHydrating ? (
                    <div className="chat-studio__loading">
                        <Skeleton className="h-20 w-3/4 mb-4" />
                        <Skeleton className="h-40 w-1/2 ml-auto mb-4" />
                        <Skeleton className="h-20 w-3/4 mb-4" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="chat-studio__empty">
                        <Sparkles size={48} className="chat-studio__empty-icon" />
                        <h2>Your Cinematic Director</h2>
                        <p>Paste your script below. I'll transform it into a cinematic production plan — scene by scene, shot by shot.</p>
                        <div className="chat-studio__hints">
                            <span>📝 Full scripts work best</span>
                            <span>🎬 I'll add camera, lighting, mood</span>
                            <span>💬 Then we refine together</span>
                        </div>
                    </div>
                ) : (
                    messages.map(msg => (
                        <ChatMessageBubble
                            key={msg.id}
                            message={msg}
                            onApproveScene={approveScene}
                            onEditScene={handleEditScene}
                            onApproveCharacter={approveCharacter}
                            onRegenerateCharacter={(id) => regenerateCharacter(id)}
                            onApproveStoryboard={approveStoryboardAndGenerate}
                        />
                    ))
                )}
                <div ref={bottomRef} />
            </ScrollArea>

            {/* Approve All bar (shown when all scenes are individually approved) */}
            {stage === 'script-review' && scenes.length > 0 && scenes.every(s => s.approved) && (
                <div className="chat-studio__approve-bar">
                    <span>All {scenes.length} scenes approved</span>
                    <Button onClick={() => sendMessage('all approved')}>
                        <ChevronRight size={14} /> Continue to Characters
                    </Button>
                </div>
            )}

            {/* Input Bar */}
            <div className="chat-studio__input-bar">
                <Textarea
                    ref={textareaRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={getPlaceholder()}
                    disabled={isProcessing || stage === 'video-generating'}
                    className="chat-studio__textarea"
                    rows={1}
                />
                <Button
                    onClick={handleSend}
                    disabled={!inputValue.trim() || isProcessing}
                    className="chat-studio__send-btn"
                    size="icon"
                >
                    <Send size={18} />
                </Button>
            </div>
        </div>
    );
};

export default ChatStudio;
