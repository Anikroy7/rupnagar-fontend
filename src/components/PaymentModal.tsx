import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, CreditCard, Smartphone, Download, Copy, CheckCircle2, Mail } from "lucide-react";
import type { Artist } from "@/data/mockData";

interface PaymentModalProps {
  artist: Artist;
  packageData: { name: string; price: number; features: string[] };
  onClose: () => void;
}

const paymentMethods = [
  { id: "bkash", name: "bKash", color: "bg-pink-500" },
  { id: "nagad", name: "Nagad", color: "bg-orange-500" },
  { id: "rocket", name: "Rocket", color: "bg-purple-500" },
  { id: "upay", name: "Upay", color: "bg-blue-500" },
];

const generateBookingId = () => `BH-${Date.now().toString(36).toUpperCase()}`;

const PaymentModal = ({ artist, packageData, onClose }: PaymentModalProps) => {
  const [step, setStep] = useState<"select" | "confirm" | "success">("select");
  const [paymentType, setPaymentType] = useState<"advance" | "full">("advance");
  const [method, setMethod] = useState("");
  const [bookingId] = useState(generateBookingId);

  const advanceAmount = Math.round(packageData.price * 0.2);
  const amount = paymentType === "advance" ? advanceAmount : packageData.price;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="glass-card rounded-2xl p-6 sm:p-8 w-full max-w-md bg-background"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-foreground">
              {step === "success" ? <span className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-primary" /> BOOKING CONFIRMED</span> : "Secure Payment"}
            </h2>
            <button onClick={onClose} className="p-1 hover:bg-muted rounded-lg transition-colors">
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>

          {step === "select" && (
            <>
              <div className="bg-muted/50 rounded-xl p-4 mb-5">
                <p className="text-sm text-muted-foreground">Booking with</p>
                <p className="font-semibold text-foreground">{artist.name} — {packageData.name}</p>
                <p className="text-2xl font-bold text-primary mt-1">${packageData.price}</p>
              </div>

              <div className="flex gap-2 mb-5">
                <button
                  onClick={() => setPaymentType("advance")}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                    paymentType === "advance"
                      ? "gold-gradient-btn"
                      : "border border-border text-muted-foreground hover:border-primary"
                  }`}
                >
                  20% Advance (${advanceAmount})
                </button>
                <button
                  onClick={() => setPaymentType("full")}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
                    paymentType === "full"
                      ? "gold-gradient-btn"
                      : "border border-border text-muted-foreground hover:border-primary"
                  }`}
                >
                  Full (${packageData.price})
                </button>
              </div>

              <p className="text-sm font-medium text-foreground mb-3">Payment Method</p>
              <div className="grid grid-cols-2 gap-2 mb-6">
                {paymentMethods.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setMethod(m.id)}
                    className={`py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                      method === m.id
                        ? "ring-2 ring-primary bg-primary/5"
                        : "border border-border hover:border-primary"
                    }`}
                  >
                    <Smartphone className="h-4 w-4" /> {m.name}
                  </button>
                ))}
              </div>

              <button
                onClick={() => method && setStep("confirm")}
                disabled={!method}
                className="w-full gold-gradient-btn py-3 rounded-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Pay ${amount}
              </button>
            </>
          )}

          {step === "confirm" && (
            <>
              <div className="text-center mb-6">
                <CreditCard className="h-12 w-12 text-secondary mx-auto mb-3" />
                <p className="text-muted-foreground text-sm">Confirm your payment of</p>
                <p className="text-3xl font-bold text-primary">${amount}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  via {paymentMethods.find((m) => m.id === method)?.name} → Rupnagor Account
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep("select")} className="flex-1 py-3 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">
                  Back
                </button>
                <button onClick={() => setStep("success")} className="flex-1 py-3 rounded-xl gold-gradient-btn text-sm font-semibold">
                  Confirm Payment
                </button>
              </div>
            </>
          )}

          {step === "success" && (
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4"
              >
                <Check className="h-10 w-10 text-primary" />
              </motion.div>
              <p className="text-foreground font-bold text-lg">Booking Confirmed!</p>
              <p className="text-sm text-muted-foreground mt-1">Payment of ${amount} received</p>

              {/* Booking Details */}
              <div className="bg-muted/50 rounded-xl p-4 mt-4 text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Booking ID</span>
                  <span className="font-mono font-semibold text-foreground flex items-center gap-1">
                    {bookingId}
                    <button onClick={() => navigator.clipboard.writeText(bookingId)} className="hover:text-primary">
                      <Copy className="h-3 w-3" />
                    </button>
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Artist</span>
                  <span className="text-foreground font-medium">{artist.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Package</span>
                  <span className="text-foreground font-medium">{packageData.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span className="text-primary font-bold">${amount}</span>
                </div>
                {paymentType === "advance" && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Remaining</span>
                    <span className="text-foreground">${packageData.price - amount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Payment</span>
                  <span className="text-foreground">{paymentMethods.find((m) => m.id === method)?.name}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <span className="text-primary font-semibold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-primary" /> Confirmed
                  </span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mt-3 flex items-start gap-2">
                <Mail className="h-4 w-4 shrink-0 mt-0.5" /> Confirmation email sent to both client & artist. Chat is now unlocked.
              </p>

              <div className="flex gap-3 mt-5">
                <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors">
                  Close
                </button>
                <button onClick={onClose} className="flex-1 py-3 rounded-xl gold-gradient-btn text-sm font-semibold flex items-center justify-center gap-2">
                  <Download className="h-4 w-4" /> Invoice PDF
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PaymentModal;
