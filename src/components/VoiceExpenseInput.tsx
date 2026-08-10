import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mic, MicOff, Send, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useAddExpense } from "@/hooks/useExpenses";
import apiClient from "@/services/api";

interface VoiceExpenseInputProps {
  onSuccess?: () => void;
}

export const VoiceExpenseInput = ({ onSuccess }: VoiceExpenseInputProps) => {
  const [text, setText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  
  const addExpense = useAddExpense();

  const startListening = () => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      toast({
        title: "Not supported",
        description: "Voice input is not supported in your browser",
        variant: "destructive",
      });
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = "en-IN";
    recognitionRef.current.maxAlternatives = 3;

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setText(transcript);
      setIsListening(false);
    };

    recognitionRef.current.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      setIsListening(false);
      toast({
        title: "Voice input error",
        description: "Could not capture voice. Please try again.",
        variant: "destructive",
      });
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current.start();
    setIsListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const parseAndAddExpense = async () => {
    if (!text.trim()) return;

    setIsParsing(true);
    try {
      const response = await apiClient.post("/expenses/parse", { text });
      const parsed = response.data.data;

      await addExpense.mutateAsync({
        amount: parsed.amount,
        description: parsed.description,
        category_id: parsed.category_id,
        bank_account_id: parsed.bank_account_id,
        date: parsed.date,
      });

      toast({
        title: "Expense added",
        description: `₹${parsed.amount} for ${parsed.description}`,
      });

      setText("");
      onSuccess?.();
    } catch (error: any) {
      console.error("Parse error:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to add expense",
        variant: "destructive",
      });
    } finally {
      setIsParsing(false);
    }
  };

  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Say or type: '800 petrol from HDFC yesterday'"
          className="pr-10 text-foreground placeholder:text-primary-foreground/90"
          onKeyDown={(e) => e.key === "Enter" && parseAndAddExpense()}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
          onClick={isListening ? stopListening : startListening}
        >
          {isListening ? (
            <MicOff className="h-4 w-4 text-destructive animate-pulse" />
          ) : (
            <Mic className="h-4 w-4 text-muted-foreground" />
          )}
        </Button>
      </div>
      <Button onClick={parseAndAddExpense} disabled={!text.trim() || isParsing}>
        {isParsing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
      </Button>
    </div>
  );
};
