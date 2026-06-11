"use client";

import { LogOut } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  title: string;
  description?: string;
}

export function Header({ title, description }: HeaderProps) {
  const { signOut } = useAuth();

  return (
    <header className="flex items-start justify-between border-b border-stone-100 bg-white px-8 py-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-stone-900">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-stone-500">{description}</p>
        )}
      </div>
      <Button variant="ghost" size="sm" onClick={signOut}>
        <LogOut className="h-4 w-4" />
        Sign out
      </Button>
    </header>
  );
}
