import { useState, useRef } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import "@/App.css";
import axios from "axios";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { LandingPage } from "@/components/LandingPage";
import { Workspace } from "@/components/Workspace";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LOADING_MESSAGES = [
  "Polishing the vibe...",
  "Deleting the cringe...",
  "Crafting pure fire...",
  "Making it less corporate...",
  "Adding that spark...",
];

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
  const landingScale = useTransform(scrollYProgress, [0, 1], [1, 0.4]);
  const landingOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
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
    if (platform === "LinkedIn") setLinkedinImages((prev) => [...prev, imageData]);
    else setTwitterImages((prev) => [...prev, imageData]);
    toast.success("Image added!");
  };

  const handleImageDelete = (platform, index) => {
    if (platform === "LinkedIn") setLinkedinImages((prev) => prev.filter((_, i) => i !== index));
    else setTwitterImages((prev) => prev.filter((_, i) => i !== index));
    toast.success("Image removed!");
  };

  return (
    <>
      <Toaster position="top-right" />
      <div
        ref={scrollContainerRef}
        className="h-screen overflow-y-auto overflow-x-hidden snap-y snap-mandatory"
        style={{ backgroundColor: "#0A0A0A" }}
      >
        <LandingPage style={{ scale: landingScale, opacity: landingOpacity }} />
        <div ref={scrollTriggerRef} className="h-[100vh] shrink-0 snap-start" aria-hidden="true" />
        <motion.section
          className="relative z-0 min-h-screen w-full origin-center snap-start"
          style={{ scale: workspaceScale, opacity: workspaceOpacity }}
        >
          <Workspace
            idea={idea}
            setIdea={setIdea}
            tone={tone}
            setTone={setTone}
            isGenerating={isGenerating}
            loadingMessage={loadingMessage}
            onGenerate={handleGenerate}
            linkedinDraft={linkedinDraft}
            twitterDraft={twitterDraft}
            linkedinImages={linkedinImages}
            twitterImages={twitterImages}
            linkedinRefining={linkedinRefining}
            twitterRefining={twitterRefining}
            onRefine={handleRefine}
            onImageAdd={handleImageAdd}
            onImageDelete={handleImageDelete}
            onCopyLinkedIn={() => toast.success("LinkedIn draft copied to clipboard!")}
            onCopyTwitter={() => toast.success("Twitter draft copied to clipboard!")}
          />
        </motion.section>
      </div>
    </>
  );
}

export default App;
