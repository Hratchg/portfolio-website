import { Editable } from "@/components/editable";
import { EditableBullets } from "@/components/editable-bullets";
import { DeleteButton } from "@/components/editable-list";
import { RevealFx } from "@/components/reveal-fx";
import type { Experience } from "@/lib/types";

/**
 * Two-column timeline: the date range sticks on the left while the role and
 * bullets scroll past on the right. All fields stay inline-editable.
 */
export function ExperienceTimeline({
  experiences,
  maxBullets,
  isDeleted = () => false,
}: {
  experiences: Experience[];
  /** Show only the first N bullets (home page). Omit for all (editable). */
  maxBullets?: number;
  isDeleted?: (id: string) => boolean;
}) {
  return (
    <div className="space-y-20 md:space-y-28">
      {experiences.map((exp) => (
        <div
          key={exp.id}
          className={`group relative flex flex-col gap-6 md:flex-row md:gap-16 ${isDeleted(exp.id) ? "pointer-events-none opacity-50" : ""}`}
          data-testid={`card-experience-${exp.id}`}
        >
          <DeleteButton table="experiences" id={exp.id} label="experience" />
          <div className="z-10 self-start md:sticky md:top-32 md:w-[38%] md:flex-shrink-0">
            <RevealFx translateY={12}>
              <p className="text-2xl font-semibold md:text-3xl">
                <Editable value={exp.startDate} table="experiences" id={exp.id} field="startDate" as="span" />
                <span className="text-primary"> – </span>
                <Editable value={exp.endDate} table="experiences" id={exp.id} field="endDate" as="span" />
              </p>
            </RevealFx>
          </div>
          <RevealFx translateY={20} className="flex-1 font-mono text-[15px] leading-7">
            <p className="text-base md:text-lg">
              <Editable
                value={exp.role}
                table="experiences"
                id={exp.id}
                field="role"
                as="span"
                className="font-semibold"
                data-testid={`text-experience-role-${exp.id}`}
              />{" "}
              <span className="text-muted-foreground">@</span>{" "}
              <Editable
                value={exp.organization}
                table="experiences"
                id={exp.id}
                field="organization"
                as="span"
                className="text-primary"
                data-testid={`text-experience-org-${exp.id}`}
              />
            </p>
            <p className="mb-5 text-sm text-muted-foreground">
              <Editable value={exp.location} table="experiences" id={exp.id} field="location" as="span" />
            </p>
            {maxBullets ? (
              <ul className="space-y-3 text-foreground/85">
                {(exp.bullets as string[]).slice(0, maxBullets).map((b) => (
                  <li key={b} className="flex gap-3">
                    <span className="text-primary">▹</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <EditableBullets bullets={exp.bullets as string[]} table="experiences" id={exp.id} field="bullets" />
            )}
          </RevealFx>
        </div>
      ))}
    </div>
  );
}
