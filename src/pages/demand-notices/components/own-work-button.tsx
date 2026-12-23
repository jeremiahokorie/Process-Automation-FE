import { Button, ButtonProps } from "@/components/ui/button";

export const OWN_WORK_TIP = "Another super admin must decide";

/** A decision button, disabled with an explanation on the user's own work. */
export default function DecisionButton({
  isOwn,
  ...props
}: ButtonProps & { isOwn: boolean }) {
  if (!isOwn) return <Button {...props} />;
  return (
    // A disabled button gets no hover, so the wrapper carries the tooltip.
    <span title={OWN_WORK_TIP} className="inline-flex flex-col">
      <Button {...props} disabled aria-describedby={undefined} />
    </span>
  );
}
