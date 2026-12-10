import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

import { testRepo } from "@/components/memo/test-utils";

// The account lives on the server; tests use an in-memory stand-in.
vi.mock("@/lib/memo/supabase-repo", () => ({ createSupabaseRepo: () => testRepo }));

beforeEach(() => testRepo.reset());

// globals: false 이므로 Testing Library 자동 cleanup이 걸리지 않는다.
afterEach(cleanup);
