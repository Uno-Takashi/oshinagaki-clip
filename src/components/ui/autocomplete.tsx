import * as React from "react";
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete";
import { cn } from "cn";

import { Input } from "@/components/ui/input";

const Autocomplete = AutocompletePrimitive.Root;

function AutocompleteInput({ className, ...props }: React.ComponentProps<"input">) {
  return <AutocompletePrimitive.Input render={<Input className={className} />} {...props} />;
}

function AutocompleteContent({ className, ...props }: AutocompletePrimitive.List.Props) {
  return (
    <AutocompletePrimitive.Portal>
      <AutocompletePrimitive.Positioner sideOffset={4} className="isolate z-50 outline-none">
        <AutocompletePrimitive.Popup
          data-slot="autocomplete-content"
          className="min-w-(--anchor-width) origin-(--transform-origin) rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
        >
          <AutocompletePrimitive.List className={cn("outline-none", className)} {...props} />
        </AutocompletePrimitive.Popup>
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  );
}

function AutocompleteItem({ className, ...props }: AutocompletePrimitive.Item.Props) {
  return (
    <AutocompletePrimitive.Item
      data-slot="autocomplete-item"
      className={cn(
        "cursor-default rounded-md px-2 py-1 whitespace-nowrap outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Autocomplete, AutocompleteContent, AutocompleteInput, AutocompleteItem };
