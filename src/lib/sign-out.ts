import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import toast from "react-hot-toast";
import { signOut } from "@/lib/auth-client";

/**
 * Shared logout flow: sign out via Better Auth, toast the result,
 * then go to the homepage and refresh session state.
 */
export async function handleSignOut(router: AppRouterInstance): Promise<boolean> {
  try {
    const { error } = await signOut();

    if (error) {
      toast.error(error.message || "Logout করা যায়নি। আবার চেষ্টা করো।");
      return false;
    }

    toast.success("সফলভাবে Logout হয়েছে");
    router.push("/");
    router.refresh();
    return true;
  } catch (err) {
    console.error("Logout Error:", err);
    toast.error("Logout করতে সমস্যা হয়েছে। আবার চেষ্টা করো।");
    return false;
  }
}
