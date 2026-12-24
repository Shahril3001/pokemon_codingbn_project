export default function Section({ title, children }) {
  return (
    <section className="section-container space-y-4 px-4 py-6 ">
      <h2 className="text-4xl font-bold text-gray-900 text-left">{title}</h2>
      {children}
    </section>
  )
}
