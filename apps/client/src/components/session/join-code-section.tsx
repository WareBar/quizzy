import { useState } from "react";
import peekingMascot from "../../assets/icons/peek.png"
import { Heading } from "../ui/heading";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Check, Copy } from "lucide-react";



const JoinCodeSection = ({ joinCode }: { joinCode: string }) => {
  const [copied, setCopied] = useState(false);
  const path = `${window.location.origin}/join?code=${joinCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
    }
  };

  return (
    <section className="rounded-2xl w-full max-w-md p-7 relative border-2 border-b-8 border-ink">

      {/*mascot peeking at the side  */}
      <div className="
      absolute top-2 -left-37
      h-40 w-40 rotate-y-180
      ">
        <img
        className='w-full h-full object-contain'
        src={peekingMascot} alt="mascot" />
      </div>


      <div className="panel-head mb-5">
        <div>
          <span className="section-kicker">Invite players</span>
          <Heading level={3}>Join the game</Heading>
        </div>
        <span className="rounded-full bg-(--sage) px-3 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-success)">
          Link · Code
        </span>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="invite-link"
            className="pl-1 text-xs font-extrabold uppercase tracking-[0.08em] text-muted-foreground"
          >
            Invite link
          </Label>
          <div className="flex items-center gap-2 rounded-md border border-(--line) bg-muted/40 p-1 pl-4">
            <input
              id="invite-link"
              readOnly
              value={path}
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 flex-1 truncate bg-transparent text-sm font-semibold text-muted-foreground outline-none"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleCopy}
              className={copied ? 'bg-success hover:bg-success' : ''}
              aria-live="polite"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="pl-1 text-xs font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Join code
          </Label>
          <p
            className="heading rounded-2xl bg-(--lavender) py-5 text-center text-4xl tracking-[0.18em] text-(--primary-dark)"
            aria-label={`Join code ${joinCode.split('').join(' ')}`}
          >
            {joinCode}
          </p>
        </div>
      </div>
    </section>
  );
};

export default JoinCodeSection