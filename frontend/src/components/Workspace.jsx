import { useState, useRef } from "react";
import { Loader2, Copy, Trash2, ImagePlus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { motion } from "framer-motion";

const TONES = ["Professional", "Witty", "Urgent", "Empathetic", "Informative"];

function DraftCard({
  platform,
  content,
  images,
  onRefine,
  onImageAdd,
  onImageDelete,
  onCopy,
  isRefining,
}) {
  const [refinementText, setRefinementText] = useState("");
  const [localRefining, setLocalRefining] = useState(false);
  const fileInputRef = useRef(null);

  const handleRefine = async () => {
    if (!refinementText.trim()) {
      toast.error("Please enter refinement instructions");
      return;
    }
    setLocalRefining(true);
    await onRefine(refinementText);
    setRefinementText("");
    setLocalRefining(false);
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => onImageAdd(reader.result);
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleCopy = () => {
    const formattedText = `${content.text}\n\n${content.hashtags.map((t) => `#${t}`).join(" ")}`;
    navigator.clipboard.writeText(formattedText);
    onCopy();
  };

  const platformColor = platform === "LinkedIn" ? "text-[#0A66C2]" : "text-[#1D9BF0]";
  const platformIcon = platform === "LinkedIn" ? "in" : "𝕏";

  return (
    <motion.div
      className="flex flex-col h-full rounded-xl border border-[#9CA3AF] bg-white/10 backdrop-blur-md p-6 transition-all duration-300 hover:shadow-soft-hover"
      data-testid={`${platform.toLowerCase()}-draft-card`}
    >
      <div className="flex items-center justify-between mb-4 -mx-1 -mt-1">
        <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-sm border border-[#9CA3AF]/30 w-full">
          <span className={`font-mono text-xl font-bold ${platformColor}`}>{platformIcon}</span>
          <h3 className="font-mono text-sm uppercase tracking-wider text-[#111827]">{platform}</h3>
        </div>
      </div>

      {content ? (
        <>
          <div className="flex-1 space-y-4 mb-4">
            <div className="rounded-lg border border-[#9CA3AF] bg-white/20 p-5 font-mono text-sm leading-relaxed text-[#111827] whitespace-pre-wrap" data-testid={`${platform.toLowerCase()}-text`}>
              {content.text}
            </div>

            {content.hashtags?.length > 0 && (
              <div className="flex flex-wrap gap-2" data-testid={`${platform.toLowerCase()}-hashtags`}>
                {content.hashtags.map((tag, idx) => (
                  <span key={idx} className="font-mono text-xs uppercase px-2.5 py-1.5 rounded border border-[#9CA3AF] bg-white/30 text-[#374151]">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {images?.length > 0 && (
              <div className="grid grid-cols-3 gap-2" data-testid={`${platform.toLowerCase()}-image-gallery`}>
                {images.map((img, idx) => (
                  <div key={idx} className="relative group aspect-square">
                    <img src={img} alt={`Attachment ${idx + 1}`} className="w-full h-full object-cover rounded-lg border border-[#9CA3AF]" />
                    <button
                      onClick={() => onImageDelete(idx)}
                      className="absolute top-1 right-1 bg-red-500/90 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`${platform.toLowerCase()}-delete-image-${idx}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 pt-5 border-t border-[#9CA3AF]">
            <div className="flex gap-3">
              <Textarea
                placeholder="Refine (e.g. make it shorter)"
                value={refinementText}
                onChange={(e) => setRefinementText(e.target.value)}
                className="flex-1 font-mono text-sm rounded-lg border border-[#9CA3AF] bg-white/50 text-[#111827] placeholder:text-[#6B7280] focus:border-primary focus:ring-1 focus:ring-primary min-h-[56px] resize-none py-3 px-4"
                data-testid={`${platform.toLowerCase()}-refine-input`}
              />
              <Button
                onClick={handleRefine}
                disabled={localRefining || isRefining || !refinementText.trim()}
                className="font-mono uppercase tracking-wider rounded-lg border border-primary bg-primary text-primary-foreground hover:bg-primary/90 px-5 py-3 shadow-soft hover:shadow-soft-hover transition-shadow duration-300"
                data-testid={`${platform.toLowerCase()}-refine-button`}
              >
                {(localRefining || isRefining) ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              </Button>
            </div>

            <div className="flex gap-3">
              <input type="file" ref={fileInputRef} onChange={handleImageSelect} accept="image/*" multiple className="hidden" />
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="secondary"
                className="flex-1 font-mono uppercase tracking-wider rounded-lg border border-[#9CA3AF] bg-white/30 text-[#111827] hover:bg-white/50 py-3 px-5"
                data-testid={`${platform.toLowerCase()}-add-images-button`}
              >
                <ImagePlus className="w-4 h-4 mr-2" />
                Add Images
              </Button>
              <Button
                onClick={handleCopy}
                className="font-mono uppercase tracking-wider rounded-lg border border-primary bg-primary text-primary-foreground hover:bg-primary/90 py-3 px-6 shadow-soft hover:shadow-soft-hover transition-shadow duration-300"
                data-testid={`${platform.toLowerCase()}-copy-button`}
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <p className="font-mono text-sm text-[#6B7280]">No draft generated yet</p>
        </div>
      )}
    </motion.div>
  );
}

export function Workspace({
  idea,
  setIdea,
  tone,
  setTone,
  isGenerating,
  loadingMessage,
  onGenerate,
  linkedinDraft,
  twitterDraft,
  linkedinImages,
  twitterImages,
  linkedinRefining,
  twitterRefining,
  onRefine,
  onImageAdd,
  onImageDelete,
  onCopyLinkedIn,
  onCopyTwitter,
}) {
  return (
    <div className="min-h-screen w-full p-6 md:p-8 lg:p-10">
      {/* Bento grid: input tile (left, full height) | LinkedIn (top right) | Twitter (bottom right) */}
      <div className="h-full min-h-[calc(100vh-4rem)] grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8 grid-rows-[auto_1fr] lg:grid-rows-2">
        {/* Input tile - Soft Glass, spans both rows on lg */}
        <div
          className="rounded-xl border border-[#9CA3AF] bg-white/10 backdrop-blur-md p-8 flex flex-col lg:row-span-2 transition-all duration-300 hover:shadow-soft-hover"
        >
          <div className="rounded-xl bg-white px-5 py-4 shadow-sm border border-[#9CA3AF]/30 -mx-1 -mt-1 mb-6">
            <h2 className="font-mono text-lg uppercase tracking-wider text-[#111827] mb-1" data-testid="app-title">
              Draft<span className="text-primary">Box</span>
            </h2>
            <p className="font-mono text-xs text-[#6B7280]">Multi-platform content studio</p>
          </div>

          <label className="font-mono text-xs uppercase tracking-wider text-[#374151] mb-3 block">Your Idea</label>
          <Textarea
            placeholder="Share your content idea..."
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            className="font-mono text-sm rounded-lg border border-[#9CA3AF] bg-white/50 text-[#111827] placeholder:text-[#6B7280] focus:border-primary focus:ring-1 focus:ring-primary min-h-[160px] resize-none py-4 px-4 mb-6"
            data-testid="idea-input"
          />

          <label className="font-mono text-xs uppercase tracking-wider text-[#374151] mb-3 block">Tone</label>
          <Select value={tone} onValueChange={setTone}>
            <SelectTrigger className="font-mono rounded-lg border border-[#9CA3AF] bg-white/50 text-[#111827] h-12 py-3 px-4 mb-6" data-testid="tone-selector">
              <SelectValue placeholder="Select tone" />
            </SelectTrigger>
            <SelectContent className="bg-[#FBFBFD] border border-[#9CA3AF] rounded-lg">
              {TONES.map((t) => (
                <SelectItem key={t} value={t} className="font-mono text-[#111827]" data-testid={`tone-option-${t.toLowerCase()}`}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            onClick={onGenerate}
            disabled={isGenerating}
            className="w-full font-mono uppercase tracking-wider rounded-lg border border-primary bg-primary text-primary-foreground hover:bg-primary/90 h-14 py-4 px-8 shadow-soft hover:shadow-soft-hover active:scale-[0.98] transition-all duration-300"
            data-testid="generate-button"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Generate Drafts
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Generate Drafts
              </span>
            )}
          </Button>

          {/* Terminal-style status box at bottom of input tile */}
          <div className="mt-auto pt-8">
            <div className="rounded-lg border border-[#9CA3AF] bg-white/30 backdrop-blur font-mono text-xs py-4 px-4 min-h-[56px] flex items-center">
              <span className="text-[#9CA3AF] select-none">&gt;</span>
              <span className="ml-3 text-[#374151]">
                {isGenerating ? loadingMessage : "Ready. Enter an idea and select a tone."}
              </span>
            </div>
          </div>
        </div>

        {/* LinkedIn card */}
        <div className="min-h-[320px] lg:min-h-0">
          <DraftCard
            platform="LinkedIn"
            content={linkedinDraft}
            images={linkedinImages}
            onRefine={(instruction) => onRefine("LinkedIn", instruction)}
            onImageAdd={(img) => onImageAdd("LinkedIn", img)}
            onImageDelete={(idx) => onImageDelete("LinkedIn", idx)}
            onCopy={onCopyLinkedIn}
            isRefining={linkedinRefining}
          />
        </div>

        {/* Twitter card */}
        <div className="min-h-[320px] lg:min-h-0">
          <DraftCard
            platform="Twitter"
            content={twitterDraft}
            images={twitterImages}
            onRefine={(instruction) => onRefine("Twitter", instruction)}
            onImageAdd={(img) => onImageAdd("Twitter", img)}
            onImageDelete={(idx) => onImageDelete("Twitter", idx)}
            onCopy={onCopyTwitter}
            isRefining={twitterRefining}
          />
        </div>
      </div>
    </div>
  );
}
