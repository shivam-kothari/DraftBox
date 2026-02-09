import { useState, useRef } from "react";
import { useScroll, useTransform, motion } from "framer-motion";
import "@/App.css";
import axios from "axios";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { LandingPage } from "@/components/LandingPage";
import { Workspace } from "@/components/Workspace";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "";
const API = BACKEND_URL ? `${BACKEND_URL}/api` : null;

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
  const landingSectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: landingSectionRef,
    offset: ["start start", "end start"],
  });
  // Normal vertical scroll; only landing elements drift horizontally
  const heroX = useTransform(scrollYProgress, [0, 0.7], ["0%", "-120%"]);
  const aboutX = useTransform(scrollYProgress, [0, 0.7], ["0%", "120%"]);
  const landingOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0]);
  const workspaceOpacity = useTransform(scrollYProgress, [0.2, 0.7], [0, 1]);
  const workspaceY = useTransform(scrollYProgress, [0.2, 0.7], ["6vh", "0vh"]);

  const handleGenerate = async () => {
    if (!idea.trim()) {
      toast.error("Please enter your content idea");
      return;
    }
    if (!tone) {
      toast.error("Please select a tone");
      return;
    }
    if (!API) {
      toast.error("Backend URL not configured. Set REACT_APP_BACKEND_URL in frontend .env and restart.");
      console.error("REACT_APP_BACKEND_URL is missing. Requests would go to invalid URL.");
      return;
    }
    setIsGenerating(true);
    setLoadingMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);

    const url = `${API}/generate`;
    try {
      const response = await axios.post(url, { idea, tone });
      setLinkedinDraft(response.data.linkedin);
      setTwitterDraft(response.data.twitter);
      toast.success("Drafts generated successfully!");
    } catch (error) {
      const status = error.response?.status;
      const detail = error.response?.data?.detail ?? error.message;
      console.error("Generation error:", { url, status, detail, error });
      if (error.code === "ERR_NETWORK" || !error.response) {
        toast.error("Cannot reach backend. Is the server running at " + (BACKEND_URL || "?") + "? Restart the backend and try again.");
      } else {
        toast.error(detail || "Failed to generate content. Please try again.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRefine = async (platform, instruction) => {
    const currentDraft = platform === "LinkedIn" ? linkedinDraft : twitterDraft;
    if (!currentDraft) return;
    if (!API) {
      toast.error("Backend URL not configured. Set REACT_APP_BACKEND_URL in frontend .env and restart.");
      return;
    }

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
      <Toaster position="top-right" theme="light" />
      <div className="relative min-h-screen w-full" style={{ margin: 0, padding: 0 }}>
        {/* Single persistent pastel background — vibrant, no wash overlay */}
        <div
          className="absolute top-0 left-0 right-0 z-0"
          style={{ height: "200vh", minHeight: "200vh" }}
        >
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(165deg, #EDE0F5 0%, #D5E8F5 45%, #F5E6DC 100%)" }}
          />
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, rgba(140, 100, 180, 0.14) 1px, transparent 0)",
              backgroundSize: "22px 22px",
            }}
          />
          <div
            className="absolute top-0 left-0 w-[min(85vw,420px)] h-[min(65vw,380px)] rounded-full opacity-70 blur-[100px]"
            style={{ background: "radial-gradient(circle, #C9A0DC 0%, #E8D4F0 40%, transparent 70%)" }}
          />
          <div
            className="absolute bottom-0 right-0 w-[min(75vw,360px)] h-[min(55vw,320px)] rounded-full opacity-65 blur-[95px]"
            style={{ background: "radial-gradient(circle, #7EC8E3 0%, #B5E0F0 40%, transparent 70%)" }}
          />
          <div
            className="absolute top-1/2 left-1/2 w-[min(70vw,340px)] h-[min(45vw,260px)] rounded-full opacity-55 blur-[80px] -translate-x-1/2 -translate-y-1/2"
            style={{ background: "radial-gradient(circle, #E8B8A8 0%, #F0DDD4 45%, transparent 70%)" }}
          />
          <div
            className="absolute top-[70%] left-[5%] w-[min(50vw,260px)] h-[min(35vw,200px)] rounded-full opacity-40 blur-[70px]"
            style={{ background: "radial-gradient(circle, #B8D8E8 0%, transparent 70%)" }}
          />
          <div className="absolute top-[15%] right-[15%] w-36 h-36 rounded-full border border-[#8B7A9E]/25" />
          <div className="absolute bottom-[20%] left-[12%] w-28 h-28 rounded-full border border-[#7BA3B8]/20" />
          <div className="absolute top-[60%] right-[22%] w-20 h-20 rounded-full border border-[#C49A8A]/20" />
        </div>

        <LandingPage
          sectionRef={landingSectionRef}
          heroX={heroX}
          aboutX={aboutX}
          opacity={landingOpacity}
        />
        <motion.section
          className="relative z-[1] min-h-screen w-full"
          style={{ opacity: workspaceOpacity, y: workspaceY }}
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
