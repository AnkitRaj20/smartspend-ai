import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useJoinGroupByCode } from '@/hooks/useGroups';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function JoinGroupPage() {
  const { inviteCode } = useParams<{ inviteCode: string }>();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const joinGroup = useJoinGroupByCode();
  const hasAttemptedJoin = useRef(false);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      // Store the intent to join and redirect to login
      if (inviteCode) {
        localStorage.setItem('pendingJoinInviteCode', inviteCode);
        toast.info('Please log in or create an account to join the group.', {
          duration: 5000,
        });
      }
      navigate('/login');
      return;
    }

    if (user && inviteCode && !joinGroup.isPending && !hasAttemptedJoin.current) {
      hasAttemptedJoin.current = true;
      
      joinGroup.mutate(inviteCode, {
        onSuccess: (data) => {
          // Join successful, navigate to the group
          navigate(`/groups/${data.id}`);
        },
        onError: (err: any) => {
          // If they are already in the group, the backend returns a specific error or we just go to groups
          const errorMsg = err.response?.data?.message || err.message || 'Failed to join group';
          
          if (errorMsg.toLowerCase().includes('already')) {
            toast.info('You are already a member of this group!');
          }
          
          navigate('/groups');
        }
      });
    }
  }, [user, loading, inviteCode, navigate, joinGroup]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <div className="flex flex-col items-center space-y-4 max-w-sm text-center">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
        <h2 className="text-2xl font-bold">Joining Group...</h2>
        <p className="text-muted-foreground">
          Please wait while we process your invitation code.
        </p>
      </div>
    </div>
  );
}
