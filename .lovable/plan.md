

# ChatGPT-Style Prompt Input for Create Film

Transform the current story textarea and separate generate button into a sleek, ChatGPT-style unified input component with an integrated send button.

## What We're Building

A modern prompt input that matches the reference image:
- Rounded pill-shaped input container with subtle border
- Clean, minimal placeholder text
- Circular send/generate button embedded on the right side
- Purple gradient send button that glows on hover
- Word count indicator integrated subtly
- Smooth focus and hover states

## Visual Design

```text
+------------------------------------------------------------------+
|                                                                    |
|  [+] Describe your video concept...          [Plan] [|||] (→)     |
|                                                                    |
+------------------------------------------------------------------+
```

The input will feature:
- Dark glass background (`bg-muted/30`) with backdrop blur
- Subtle border that glows purple on focus
- Circular purple gradient send button (40px) on the right
- Optional toolbar icons on the left (can add later)
- Expandable - grows with content up to a max height

## Technical Changes

### 1. Update `src/components/studio/ToolsPanel.tsx`

**Remove:**
- The separate "Your Story" section with label and textarea (lines 239-273)
- The footer section with the big generate button (lines 712-744)

**Add:**
- New `ChatPromptInput` component at the bottom of the panel
- Integrated send button with loading state
- Auto-expanding textarea that grows with content
- Word count shown as a subtle badge inside the input

### 2. New ChatPromptInput Structure

```text
<div className="relative glass-card rounded-2xl p-3">
  <!-- Left side: optional action buttons -->
  <div className="flex items-start gap-3">
    <button className="p-2 rounded-lg hover:bg-muted/50">
      <Plus />
    </button>
    
    <!-- Expandable textarea -->
    <textarea 
      className="flex-1 bg-transparent resize-none"
      placeholder="Describe your video concept..."
      rows={1}
    />
    
    <!-- Right side: send button -->
    <button className="w-10 h-10 rounded-full btn-kling">
      <ArrowUp />
    </button>
  </div>
  
  <!-- Word count badge (subtle) -->
  <span className="absolute bottom-2 left-14 text-xs text-muted-foreground">
    {wordCount}/10+
  </span>
</div>
```

### 3. Key Features

- **Auto-expand**: Textarea grows as user types (min 1 row, max 6 rows)
- **Enter to submit**: Press Enter to generate (Shift+Enter for new line)
- **Loading state**: Send button shows spinner when generating
- **Disabled state**: Button dims when word count < 10
- **Focus glow**: Purple border glow when focused
- **Error display**: Error message appears below the input

### 4. Layout Adjustment

Move all the settings (Duration, Aspect Ratio, Style, etc.) above the prompt input, making the prompt the focal point at the bottom - exactly like ChatGPT where settings/context is above and the input is anchored at the bottom.

## CSS Additions in `src/index.css`

```css
.chat-input-container {
  background: linear-gradient(
    135deg,
    hsl(220 18% 10% / 0.9) 0%,
    hsl(220 18% 8% / 0.95) 100%
  );
  border: 1px solid hsl(220 15% 20% / 0.5);
  transition: all 0.2s ease;
}

.chat-input-container:focus-within {
  border-color: hsl(280 85% 65% / 0.5);
  box-shadow: 0 0 20px hsl(280 85% 65% / 0.15);
}

.send-button-chat {
  /* Circular purple gradient with glow */
  background: linear-gradient(135deg, hsl(280 85% 55%), hsl(280 85% 45%));
  box-shadow: 0 0 15px hsl(280 85% 65% / 0.3);
}
```

## Result

A premium, ChatGPT-inspired prompt input that:
- Feels modern and intuitive
- Keeps the send action visually connected to the input
- Matches the minimal aesthetic of the reference image
- Maintains all existing functionality (word count validation, loading states, error handling)

