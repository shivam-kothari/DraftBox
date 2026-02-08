import { useState, useRef } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import "@/App.css";
import axios from "axios";
import { Loader2, Copy, Trash2, ImagePlus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { HeroSection } from "@/components/HeroSection";
import { WorkspaceSection } from "@/components/WorkspaceSection";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LOADING_MESSAGES = [
  "Polishing the vibe...",
  "Deleting the cringe...",
  "Crafting pure fire...",
  "Making it less corporate...",
  "Adding that spark...",
];

const TONES = ["Professional", "Witty", "Urgent", "Empathetic", "Informative"];

function DraftCard({ platform, content, images, onRefine, onImageAdd, onImageDelete, onCopy, isRefining }) {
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
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageAdd(reader.result);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleCopy = () => {
    const formattedText = `${content.text}\n\n${content.hashtags.map(tag => `#${tag}`).join(' ')}`;
    navigator.clipboard.writeText(formattedText);
    onCopy();
  };

  const platformColor = platform === "LinkedIn" ? "text-blue-400" : "text-sky-400";
  const platformIcon = platform === "LinkedIn" ? "in" : "𝕏";

  return (
    <div className="bg-card border border-border rounded-sm p-6 flex flex-col h-full hover:border-primary/50 transition-colors duration-300" data-testid={`${platform.toLowerCase()}-draft-card`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className={`font-mono text-2xl font-bold ${platformColor}`}>{platformIcon}</span>
          <h3 className="font-mono text-lg uppercase tracking-wider">{platform}</h3>
        </div>
      </div>

      {content ? (
        <>
          <div className="flex-1 space-y-4 mb-4">
            <div className="bg-secondary/30 border border-border/50 rounded-sm p-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap" data-testid={`${platform.toLowerCase()}-text`}>{content.text}</p>
            </div>

            {content.hashtags && content.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2" data-testid={`${platform.toLowerCase()}-hashtags`}>
                {content.hashtags.map((tag, idx) => (
                  <span key={idx} className="bg-secondary text-secondary-foreground border border-border font-mono text-xs uppercase px-2 py-1 rounded-sm">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {images && images.length > 0 && (
              <div className="grid grid-cols-3 gap-2" data-testid={`${platform.toLowerCase()}-image-gallery`}>
                {images.map((img, idx) => (
                  <div key={idx} className="relative group aspect-square">
                    <img src={img} alt={`Attachment ${idx + 1}`} className="w-full h-full object-cover rounded-sm border border-border" />
                    <button
                      onClick={() => onImageDelete(idx)}
                      className="absolute top-1 right-1 bg-destructive text-destructive-foreground p-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`${platform.toLowerCase()}-delete-image-${idx}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex gap-2">
              <Textarea
                placeholder="Refine instructions (e.g., make it shorter)"
                value={refinementText}
                onChange={(e) => setRefinementText(e.target.value)}
                className="flex-1 bg-input/50 border-border focus:border-primary focus:ring-1 focus:ring-primary font-mono text-sm rounded-sm min-h-[60px] resize-none"
                data-testid={`${platform.toLowerCase()}-refine-input`}
              />
              <Button
                onClick={handleRefine}
                disabled={localRefining || isRefining || !refinementText.trim()}
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono uppercase tracking-wider rounded-sm px-4"
                data-testid={`${platform.toLowerCase()}-refine-button`}
              >
                {(localRefining || isRefining) ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              </Button>
            </div>

            <div className="flex gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                multiple
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                variant="secondary"
                className="flex-1 bg-secondary text-secondary-foreground hover:bg-secondary/80 font-mono uppercase tracking-wider rounded-sm border border-border"
                data-testid={`${platform.toLowerCase()}-add-images-button`}
              >
                <ImagePlus className="w-4 h-4 mr-2" />
                Add Images
              </Button>
              <Button
                onClick={handleCopy}
                className="bg-primary text-primary-foreground hover:bg-primary/90 font-mono uppercase tracking-wider rounded-sm"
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
          <p className="text-muted-foreground font-mono text-sm">No draft generated yet</p>
        </div>
      )}
    </div>
  );
}

function App() {
  const [idea, setIdea] = useState("");
  const [tone, setTone] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [linkedinDraft, setLinkedinDraft] = useState(null);
  const [twitterDraft, setTwitterDraft] = useState(null);
  const [linkedinImages, setLinkedinImages] = useState([]);
  const [twitterImages, setTwitterImages] = useState([]);
  const [linkedinRefining, setLinkedinRefining] = useState(false);
  const [twitterRefining, setTwitterRefining] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const scrollContainerRef = useRef(null);
  const scrollTriggerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    container: scrollContainerRef,
    target: scrollTriggerRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.4]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const workspaceScale = useTransform(scrollYProgress, [0, 1], [0.8, 1]);
  const workspaceOpacity = useTransform(scrollYProgress, [0, 0.6], [0, 1]);

  const handleGenerate = async () => {
    if (!idea.trim()) {
      toast.error("Please enter your content idea");
      return;
    }
    if (!tone) {
      toast.error("Please select a tone");
      return;
    }

    setIsGenerating(true);
    setLoadingMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);

    try {
      const response = await axios.post(`${API}/generate`, { idea, tone });
      setLinkedinDraft(response.data.linkedin);
      setTwitterDraft(response.data.twitter);
      toast.success("Drafts generated successfully!");
    } catch (error) {
      console.error("Generation error:", error);
      toast.error("Failed to generate content. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (platform, instruction) => {
    const currentDraft = platform === "LinkedIn" ? linkedinDraft : twitterDraft;
    if (!currentDraft) return;

    if (platform === "LinkedIn") setLinkedinRefining(true);
    else setTwitterRefining(true);

    try {
      const response = await axios.post(`${API}/refine`, {
        platform,
        current_text: currentDraft.text,
        instruction,
      });

      const updatedDraft = { ...currentDraft, text: response.data.text };
      if (platform === "LinkedIn") setLinkedinDraft(updatedDraft);
      else setTwitterDraft(updatedDraft);

      toast.success(`${platform} draft refined!`);
    } catch (error) {
      console.error("Refinement error:", error);
      toast.error("Failed to refine content. Please try again.");
    } finally {
      if (platform === "LinkedIn") setLinkedinRefining(false);
      else setTwitterRefining(false);
    }
  };

  const handleImageAdd = (platform, imageData) => {
    if (platform === "LinkedIn") {
      setLinkedinImages(prev => [...prev, imageData]);
    } else {
      setTwitterImages(prev => [...prev, imageData]);
    }
    toast.success("Image added!");
  };

  const handleImageDelete = (platform, index) => {
    if (platform === "LinkedIn") {
      setLinkedinImages(prev => prev.filter((_, i) => i !== index));
    } else {
      setTwitterImages(prev => prev.filter((_, i) => i !== index));
    }
    toast.success("Image removed!");
  };

  return (
    <>
      <Toaster position="top-right" />
      <div
        ref={scrollContainerRef}
        className="h-screen overflow-y-auto overflow-x-hidden bg-background snap-y snap-mandatory"
      >
        <HeroSection style={{ scale: heroScale, opacity: heroOpacity }} />
        <div ref={scrollTriggerRef} className="h-[100vh] shrink-0 snap-start" aria-hidden="true" />
        <WorkspaceSection style={{ scale: workspaceScale, opacity: workspaceOpacity }}>
          <div className="sticky top-0 grid grid-cols-1 lg:grid-cols-12 gap-0 min-h-screen overflow-hidden">
            {/* Left Sidebar - Input Area */}
            <div className="col-span-1 lg:col-span-4 h-screen overflow-y-auto border-r border-border p-6 lg:p-8 bg-card/30 backdrop-blur-sm">
            <div className="space-y-6">
              <div>
                <h1 className="font-mono text-4xl md:text-5xl font-bold uppercase tracking-tighter mb-2" data-testid="app-title">
                  Draft<span className="text-primary">Box</span>
                </h1>
                <p className="text-muted-foreground text-sm">Multi-platform content studio</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-sm uppercase tracking-wide mb-2 text-foreground">Your Idea</label>
                  <Textarea
                    placeholder="Share your content idea..."
                    value={idea}
                    onChange={(e) => setIdea(e.target.value)}
                    className="bg-input/50 border-border focus:border-primary focus:ring-1 focus:ring-primary font-mono text-sm rounded-sm min-h-[150px] resize-none"
                    data-testid="idea-input"
                  />
                </div>

                <div>
                  <label className="block font-mono text-sm uppercase tracking-wide mb-2 text-foreground">Tone</label>
                  <Select value={tone} onValueChange={setTone}>
                    <SelectTrigger className="bg-input/50 border-border focus:border-primary focus:ring-1 focus:ring-primary font-mono rounded-sm h-12" data-testid="tone-selector">
                      <SelectValue placeholder="Select tone" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover border-border rounded-sm">
                      {TONES.map((t) => (
                        <SelectItem key={t} value={t} className="font-mono" data-testid={`tone-option-${t.toLowerCase()}`}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-mono uppercase tracking-wider rounded-sm h-12 active:scale-95 transition-transform"
                  data-testid="generate-button"
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {loadingMessage}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Generate Drafts
                    </span>
                  )}
                </Button>
              </div>

              <div className="pt-6 border-t border-border">
                <p className="text-xs text-muted-foreground font-mono">
                  Powered by Gemini AI • Industrial Minimalist Design
                </p>
              </div>
            </div>
          </div>

          {/* Right Content Area - Draft Cards */}
          <div className="col-span-1 lg:col-span-8 h-full overflow-y-auto p-6 lg:p-8 bg-background">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
              <DraftCard
                platform="LinkedIn"
                content={linkedinDraft}
                images={linkedinImages}
                onRefine={(instruction) => handleRefine("LinkedIn", instruction)}
                onImageAdd={(img) => handleImageAdd("LinkedIn", img)}
                onImageDelete={(idx) => handleImageDelete("LinkedIn", idx)}
                onCopy={() => toast.success("LinkedIn draft copied to clipboard!")}
                isRefining={linkedinRefining}
              />
              <DraftCard
                platform="Twitter"
                content={twitterDraft}
                images={twitterImages}
                onRefine={(instruction) => handleRefine("Twitter", instruction)}
                onImageAdd={(img) => handleImageAdd("Twitter", img)}
                onImageDelete={(idx) => handleImageDelete("Twitter", idx)}
                onCopy={() => toast.success("Twitter draft copied to clipboard!")}
                isRefining={twitterRefining}
              />
            </div>
          </div>
          </div>
        </WorkspaceSection>
      </div>
    </>
  );
}

export default App;
