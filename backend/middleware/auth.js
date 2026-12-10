import { getSupabaseAdmin } from "../config/supabase.js";

export async function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : "";
    if (!token) return res.status(401).json({ success: false, message: "Please sign in to continue." });

    const supabase = getSupabaseAdmin();
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !authData.user) return res.status(401).json({ success: false, message: "Your session is invalid or has expired." });

    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("id, shop_id, full_name, email, role, is_active")
      .eq("id", authData.user.id)
      .single();
    if (profileError || !profile?.is_active) return res.status(403).json({ success: false, message: "Your account is not ready or is inactive." });

    req.user = { id: profile.id, shopId: profile.shop_id, name: profile.full_name, email: profile.email, role: profile.role };
    next();
  } catch (error) { next(error); }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) return res.status(403).json({ success: false, message: "You do not have permission for this action." });
    next();
  };
}
