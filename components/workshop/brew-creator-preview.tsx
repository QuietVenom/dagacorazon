"use client";

import { forwardRef } from "react";
import type { BrewType, SavedSegment } from "@/lib/storage";
import type { ResourceLanguage } from "@/lib/resource-types";
import type { Trait, TrackerConfig } from "@/lib/types";
import { t, ui, useLanguage } from "@/lib/i18n";
import { SegmentCard } from "@/components/segment-card";
import { Statblock } from "@/components/statblock";

export const BrewCreatorPreview = forwardRef<
  HTMLDivElement,
  {
    brewType: BrewType;
    data: Record<string, string>;
    traits: Trait[];
    segments: SavedSegment[];
    trackers: TrackerConfig;
    contentLanguage: ResourceLanguage;
    withSegments: boolean;
  }
>(function BrewCreatorPreview(
  {
    brewType,
    data,
    traits,
    segments,
    trackers,
    contentLanguage,
    withSegments,
  },
  ref,
) {
  const { language } = useLanguage();
  return (
    <aside className="space-y-5 desk:sticky desk:top-20 desk:self-start">
      <div>
        <h2 className="mb-2 font-display text-[11px] font-semibold tracking-[0.2em] text-mist uppercase">{t(ui.preview, language)}</h2>
        <div ref={ref} className="space-y-3">
          <Statblock
            brewType={brewType}
            data={data}
            traits={traits}
            segments={segments}
            trackers={trackers}
            contentLanguage={contentLanguage}
            emptyHint=""
            hideSegments={withSegments}
          />
          {withSegments && segments.map((segment, index) => (
            <SegmentCard key={index} segment={segment} segments={segments} />
          ))}
        </div>
      </div>
    </aside>
  );
});
