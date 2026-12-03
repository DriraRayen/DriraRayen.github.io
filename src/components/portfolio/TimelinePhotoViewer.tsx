import { Images } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { GalleryImage } from "@/lib/galleryLoader";

interface TimelinePhotoViewerProps {
   title: string;
   photos: GalleryImage[];
}

const TimelinePhotoViewer = ({ title, photos }: TimelinePhotoViewerProps) => (
   <div className="timeline-entry-photos mt-4 md:hidden">
      <figure className="border border-elden-gold/40 bg-elden-dark p-1">
         <img
            src={photos[0].src}
            alt={`Cover photo for ${title}`}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-cover"
         />
      </figure>
      <Dialog>
         <DialogTrigger className="mt-2 inline-flex min-h-11 items-center gap-2 rounded border border-elden-gold/50 px-3 font-sans text-sm text-gold-light hover:border-gold focus-visible:outline-gold">
            <Images className="h-4 w-4" aria-hidden="true" />
            View photos <span className="text-muted-foreground">({photos.length})</span>
         </DialogTrigger>
         <DialogContent aria-describedby={undefined} className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto border-elden-gold/50 bg-elden-dark p-4">
            <DialogTitle className="pr-8 leading-snug text-gold">{title} photos</DialogTitle>
            <div className="space-y-3">
               {photos.map((photo, index) => (
                  <img
                     key={photo.src}
                     src={photo.src}
                     alt={photo.isLogo ? `${title} logo` : `${title}, photo ${index + 1}`}
                     loading="lazy"
                     decoding="async"
                     className="aspect-[4/3] w-full border border-elden-gold/30 bg-black/20 object-contain"
                  />
               ))}
            </div>
         </DialogContent>
      </Dialog>
   </div>
);

export default TimelinePhotoViewer;
