import { useNavigate } from "react-router-dom";
import { Globe } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";

export default function CommandMenu({ open, onOpenChange, groups, domains = [] }) {
  const navigate = useNavigate();

  const go = (to) => {
    onOpenChange(false);
    navigate(to);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search the dashboard"
      description="Jump to a page or one of your domains"
      showCloseButton={false}
      className="rounded-xl border-border sm:max-w-lg"
    >
      <CommandInput placeholder="Search pages and domains..." />
      <CommandList className="max-h-[360px]">
        <CommandEmpty>Nothing matches that search.</CommandEmpty>
        {domains.length > 0 && (
          <>
            <CommandGroup heading="Your domains">
              {domains.map((d) => {
                const fqdn = `${d.name}.${d.domain || "indevs.in"}`;
                return (
                  <CommandItem key={d._id} value={fqdn} onSelect={() => go(`/domains/${d._id}`)}>
                    <Globe strokeWidth={1.75} />
                    <span className="truncate font-mono text-[12.5px]">{fqdn}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{d.status}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}
        {groups.map((group) => (
          <CommandGroup key={group.title} heading={group.title}>
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <CommandItem key={item.to} value={`${group.title} ${item.label}`} onSelect={() => go(item.to)}>
                  <Icon strokeWidth={1.75} />
                  {item.label}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
