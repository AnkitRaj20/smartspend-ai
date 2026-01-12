import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Mail, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface User {
  id: string;
  email: string | null;
  full_name: string | null;
  app_role: string;
}

interface SendEmailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  users: User[];
}

export const SendEmailModal = ({ open, onOpenChange, users }: SendEmailModalProps) => {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [sending, setSending] = useState(false);

  const usersWithEmail = users.filter(u => u.email);

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedUsers(usersWithEmail.map(u => u.email!));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleUserToggle = (email: string) => {
    setSelectedUsers(prev => 
      prev.includes(email) 
        ? prev.filter(e => e !== email)
        : [...prev, email]
    );
  };

  const handleSend = async () => {
    if (selectedUsers.length === 0) {
      toast.error("Please select at least one recipient");
      return;
    }
    if (!subject.trim()) {
      toast.error("Please enter a subject");
      return;
    }
    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    setSending(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;

      const response = await supabase.functions.invoke("send-email", {
        body: {
          to: selectedUsers,
          subject,
          html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">${subject}</h2>
            <div style="color: #555; line-height: 1.6;">${message.replace(/\n/g, "<br>")}</div>
            <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;" />
            <p style="color: #999; font-size: 12px;">This email was sent from the admin panel.</p>
          </div>`,
        },
      });

      if (response.error) throw response.error;

      const results = response.data?.results || [];
      const successCount = results.filter((r: any) => r.success).length;
      const failCount = results.filter((r: any) => !r.success).length;

      if (failCount === 0) {
        toast.success(`Email sent successfully to ${successCount} recipient(s)`);
      } else {
        toast.warning(`Sent to ${successCount}, failed for ${failCount} recipient(s)`);
      }

      onOpenChange(false);
      setSubject("");
      setMessage("");
      setSelectedUsers([]);
      setSelectAll(false);
    } catch (error: any) {
      console.error("Error sending email:", error);
      toast.error(error.message || "Failed to send email");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Send Email to Users
          </DialogTitle>
          <DialogDescription>
            Compose and send emails to selected users
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Recipients</Label>
            <div className="flex items-center space-x-2 mb-2">
              <Checkbox 
                id="select-all" 
                checked={selectAll}
                onCheckedChange={handleSelectAll}
              />
              <label htmlFor="select-all" className="text-sm cursor-pointer">
                Select all users ({usersWithEmail.length})
              </label>
            </div>
            <ScrollArea className="h-32 border rounded-md p-2">
              {usersWithEmail.map(user => (
                <div key={user.id} className="flex items-center space-x-2 py-1">
                  <Checkbox 
                    id={user.id}
                    checked={selectedUsers.includes(user.email!)}
                    onCheckedChange={() => handleUserToggle(user.email!)}
                  />
                  <label htmlFor={user.id} className="text-sm cursor-pointer flex-1">
                    {user.full_name || "Unknown"} ({user.email})
                  </label>
                </div>
              ))}
            </ScrollArea>
            <p className="text-xs text-muted-foreground">
              {selectedUsers.length} recipient(s) selected
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Input 
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea 
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message here..."
              rows={6}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSend} disabled={sending}>
              {sending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              Send Email
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
