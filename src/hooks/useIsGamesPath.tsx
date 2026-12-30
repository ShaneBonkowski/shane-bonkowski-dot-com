"use client";

import { usePathname } from "next/navigation";

const useIsGamesPath = () => usePathname().startsWith("/games");

export default useIsGamesPath;
