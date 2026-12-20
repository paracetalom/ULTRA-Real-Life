import { calm, setMotion } from "../lib/motion";
import "./MotionSwitch.css";

/** Lets visitors choose between the calm and the animated page, whatever their computer is set to.
 *  `offer` is the invitation in the hero, shown only while the page is calm. */
export default function MotionSwitch({ offer = false }: { offer?: boolean }) {
  if (offer && !calm) return null;
  return (
    <button type="button" className={offer ? "motion motion--offer" : "motion"} onClick={() => setMotion(calm)}>
      {offer && <svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0L10 6L0 12Z" /></svg>}
      {calm ? "Turn on animation" : "Turn off animation"}
    </button>
  );
}
