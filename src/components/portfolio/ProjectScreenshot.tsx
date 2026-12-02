import * as Dialog from "@radix-ui/react-dialog";
import { Maximize2, X } from "lucide-react";
import { soundEffects } from "@/lib/soundEffects";

interface Props {
   title: string;
   src: string;
   alt: string;
   className: string;
   showExpandIcon?: boolean;
   inspectLabel?: string;
}

export default function ProjectScreenshot({ title, src, alt, className, showExpandIcon, inspectLabel }: Props) {
   return (
      <Dialog.Root onOpenChange={(open) => {
         if (open) soundEffects.playModalOpen();
         else soundEffects.playModalClose();
      }}>
         <Dialog.Trigger className={className} aria-label={inspectLabel ? `${inspectLabel}: ${alt}` : `Enlarge screenshot of ${alt}`}>
            <img src={src} alt="" loading="lazy" />
            {showExpandIcon && <span aria-hidden="true" className="project-feature-enlarge"><Maximize2 /></span>}
            {inspectLabel && <span aria-hidden="true" className="project-feature-inspect">{inspectLabel}</span>}
         </Dialog.Trigger>
         <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm animate-fadeIn" />
            <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-[101] -translate-x-1/2 -translate-y-1/2 outline-none animate-fadeIn">
               <Dialog.Title className="sr-only">{title} screenshot</Dialog.Title>
               <img src={src} alt={alt} className="max-h-[88dvh] max-w-[92vw] object-contain shadow-[0_0_40px_rgba(218,165,32,0.18)]" />
               <Dialog.Close aria-label="Close screenshot" className="absolute right-2 top-2 rounded-full border border-elden-gold/50 bg-elden-dark/90 p-3 text-gold transition-colors hover:bg-elden-dark focus-visible:ring-2 focus-visible:ring-gold">
                  <X className="h-5 w-5" />
               </Dialog.Close>
            </Dialog.Content>
         </Dialog.Portal>
      </Dialog.Root>
   );
}
