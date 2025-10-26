import { AuthState, User } from "@/types";
import { mockUser } from "./timeTracking";

// Re-export mockUser for convenience
export { mockUser };

// Mock authentication for development
export const mockAuthState: AuthState = {
  user: mockUser,
  isAuthenticated: true,
  token: "mock-token-123",
};

export const login = async (
  email: string,
  password: string,
): Promise<AuthState> => {
  // Mock login implementation
  await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate API call

  if (email && password) {
    return {
      user: mockUser,
      isAuthenticated: true,
      token: "mock-token-123",
    };
  }

  throw new Error("Invalid credentials");
};

export const logout = async (): Promise<void> => {
  // Mock logout implementation
  await new Promise((resolve) => setTimeout(resolve, 500));
};

export const getCurrentUser = (): User | null => {
  return mockUser;
};

export const isAuthenticated = (): boolean => {
  return true; // Mock always authenticated for development
};
