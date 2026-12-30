export default function AnalysisIcon({ name, size = 36 }) {
  return (
    <img
      src={`/images/interface/analysis/${name}.webp`}
      width={size}
      height={size}
      className="analysis-icon"
      draggable={false}
      alt=""
    />
  )
}
