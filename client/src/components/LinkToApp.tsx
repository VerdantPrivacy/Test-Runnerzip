import { useLocation } from "wouter";
import { type MouseEvent, type ReactNode } from "react";

interface LinkToAppProps {
  children: ReactNode;
  className?: string;
}

export default function LinkToApp({ children, className }: LinkToAppProps) {
  const [, setLocation] = useLocation();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setLocation("/app");
  };

  return (
    <a href="/app" onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
