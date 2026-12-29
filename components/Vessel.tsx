import styles from "./Vessel.module.css";

type Props = {
  /** intake / target. Can exceed 1; the water simply stays full. */
  fraction: number;
  met: boolean;
  /** True briefly when crossing 100%, triggering gentle one-shot ripple rings. */
  ripple?: boolean;
};

// One full wave period is 100 units, so sliding by exactly half the (200%-wide)
// SVG loops seamlessly.
const WAVE = "M0,10 Q25,0 50,10 T100,10 T150,10 T200,10 V20 H0 Z";

/** Glass tumbler that fills with water as you drink. Purely presentational. */
export default function Vessel({ fraction, met, ripple = false }: Props) {
  const level = Math.min(1, Math.max(0, fraction));
  const pct = met ? 100 : Math.min(99, Math.floor(level * 100));

  return (
    <div className={styles.wrap}>
      <div className={styles.stage} data-met={met}>
        {ripple && (
          <>
            <span className={`${styles.ring} ${styles.ringOne}`} aria-hidden="true" />
            <span className={`${styles.ring} ${styles.ringTwo}`} aria-hidden="true" />
          </>
        )}

        <div
          className={styles.vessel}
          data-met={met}
          role="img"
          aria-label={`Water level: ${pct}% of today's goal${met ? ", goal met" : ""}`}
        >
          <div
            className={styles.water}
            data-empty={level === 0}
            data-met={met}
            style={{ "--fill": `${(level * 100).toFixed(2)}%` } as React.CSSProperties}
          >
            <svg
              className={`${styles.wave} ${styles.waveBack}`}
              viewBox="0 0 200 20"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              <path d={WAVE} />
            </svg>
            <svg
              className={styles.wave}
              viewBox="0 0 200 20"
              preserveAspectRatio="none"
              aria-hidden="true"
              focusable="false"
            >
              <path d={WAVE} />
            </svg>
          </div>

          <span className={styles.specular} aria-hidden="true" />
          <span className={styles.rim} aria-hidden="true" />

          <div className={styles.readout} aria-hidden="true">
            <span className={styles.pct}>{pct}%</span>
            <span className={styles.sub}>
              {met ? "goal met" : "of today's goal"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
