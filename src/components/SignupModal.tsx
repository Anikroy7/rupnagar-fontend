import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Palette, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SignupModalProps {
  open: boolean;
  onClose: () => void;
}

const SignupModal = ({ open, onClose }: SignupModalProps) => {
  const navigate = useNavigate();

  const handleSelect = (role: "artist" | "client") => {
    onClose();
    navigate(role === "artist" ? "/artist-signup" : "/customer-signup");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="glass-card rounded-2xl p-8 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-secondary" />
                <h2 className="text-xl font-bold text-foreground">Join Rupnagor</h2>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-full hover:bg-muted transition-colors">
                <X className="h-5 w-5 text-muted-foreground" />
              </button>
            </div>

            <p className="text-sm text-muted-foreground mb-6">How would you like to join?</p>

            <div className="grid grid-cols-1 gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelect("artist")}
                className="glass-card rounded-2xl p-6 text-left hover:shadow-xl transition-all border-2 border-transparent hover:border-secondary group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
                    <Palette className="h-7 w-7 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-lg">Join as Artist</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Set up skills, packages & start earning
                    </p>
                  </div>
                </div>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelect("client")}
                className="glass-card rounded-2xl p-6 text-left hover:shadow-xl transition-all border-2 border-transparent hover:border-primary group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Heart className="h-7 w-7 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-lg">Join as Client</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Search & book bridal artists instantly
                    </p>
                  </div>
                </div>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SignupModal;
