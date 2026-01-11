import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
export type AppRole = 'super_admin' | 'admin' | 'user';

interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  plan: string | null;
  role: string | null;
  created_at: string | null;
  updated_at: string | null;
}

interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export const useUserRole = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["user-role", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from("user_roles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) {
        console.error("Error fetching user role:", error);
        return null;
      }

      return data as UserRole | null;
    },
    enabled: !!user?.id,
  });
};

export const useIsAdmin = () => {
  const { data: userRole, isLoading } = useUserRole();
  
  return {
    isAdmin: userRole?.role === 'admin' || userRole?.role === 'super_admin',
    isSuperAdmin: userRole?.role === 'super_admin',
    role: userRole?.role,
    isLoading,
  };
};

export const useAllUsers = () => {
  const { isAdmin } = useIsAdmin();

  return useQuery({
    queryKey: ["admin-all-users"],
    queryFn: async () => {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (profilesError) throw profilesError;

      // Get all user roles
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("*");

      if (rolesError) throw rolesError;

      // Merge profiles with roles
      const usersWithRoles = (profiles as Profile[]).map((profile) => {
        const userRole = (roles as UserRole[]).find((r) => r.user_id === profile.id);
        return {
          ...profile,
          app_role: userRole?.role || 'user',
          role_id: userRole?.id,
        };
      });

      return usersWithRoles;
    },
    enabled: isAdmin,
  });
};

export const useAuditLogs = () => {
  const { isAdmin } = useIsAdmin();

  return useQuery({
    queryKey: ["admin-audit-logs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      return data as AuditLog[];
    },
    enabled: isAdmin,
  });
};

export const useUpdateUserRole = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      // Check if user already has a role
      const { data: existing } = await supabase
        .from("user_roles")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

      if (existing) {
        // Update existing role
        const { error } = await supabase
          .from("user_roles")
          .update({ role })
          .eq("user_id", userId);

        if (error) throw error;
      } else {
        // Insert new role
        const { error } = await supabase
          .from("user_roles")
          .insert({ user_id: userId, role });

        if (error) throw error;
      }

      // Log the action
      await supabase.from("audit_logs").insert({
        user_id: user?.id,
        action: "update_role",
        entity_type: "user_roles",
        entity_id: userId,
        details: { new_role: role },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-all-users"] });
      toast.success("User role updated successfully");
    },
    onError: (error) => {
      console.error("Error updating role:", error);
      toast.error("Failed to update user role");
    },
  });
};

export const useLogAuditAction = () => {
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({
      action,
      entityType,
      entityId,
      details,
    }: {
      action: string;
      entityType: string;
      entityId?: string;
      details?: Record<string, string | number | boolean | null>;
    }) => {
      const { error } = await supabase.from("audit_logs").insert([{
        user_id: user?.id,
        action,
        entity_type: entityType,
        entity_id: entityId,
        details: details ?? null,
      }]);

      if (error) throw error;
    },
  });
};
