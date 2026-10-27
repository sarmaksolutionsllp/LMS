import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  reload,
  type User,
} from "firebase/auth";

import { getConfiguredAuth } from "./firebase";

export async function registerWithEmail(
  name: string,
  email: string,
  password: string
): Promise<User> {
  const auth = getConfiguredAuth();
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  try {
    await updateProfile(credential.user, {
      displayName: name.trim(),
    });

    await sendEmailVerification(credential.user);

    await signOut(auth);

    return credential.user;
  } catch (error) {
    // Keep the Firebase account so the user can retry verification later.
    throw error;
  }
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<User> {
  const auth = getConfiguredAuth();
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await reload(credential.user);

  if (!credential.user.emailVerified) {
    await signOut(auth);
    throw new Error(
      "Please verify your email using the link we sent before signing in."
    );
  }

  return credential.user;
}

export async function resetPassword(email: string): Promise<void> {
  const auth = getConfiguredAuth();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutUser(): Promise<void> {
  const auth = getConfiguredAuth();
  await signOut(auth);
}

export async function resendVerificationEmail(
  user: User
): Promise<void> {
  await reload(user);

  if (user.emailVerified) {
    throw new Error("Your email is already verified. Please sign in.");
  }

  await sendEmailVerification(user);
}