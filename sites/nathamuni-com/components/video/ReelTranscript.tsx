import type { Transcript } from '@/lib/transcripts'

/** What is said in the reel, in English and as spoken. Rendered on the server for search engines. */
export function ReelTranscript({ transcript }: { transcript: Transcript }) {
  return (
    <section className="section" data-testid="reel-transcript">
      <div className="glass-card p-5 sm:p-8 max-w-4xl mx-auto flex flex-col gap-4">
        <h2 className="font-display text-xl">{transcript.topic ?? 'What I say in this reel'}</h2>
        <p className="text-white/60 text-sm">
          My words from this reel, translated to English. AI wrote this from the audio, so small mistakes are possible.
        </p>
        {transcript.english.map((p, i) => (
          <p key={i} className="text-white/80 leading-relaxed max-w-prose">
            {p}
          </p>
        ))}
        <details>
          <summary className="cursor-pointer py-3 text-white/80">Read it as spoken (Tamil and English)</summary>
          <div lang="ta" className="flex flex-col gap-4 pt-2">
            {transcript.original.map((p, i) => (
              <p key={i} className="text-white/80 leading-relaxed max-w-prose">
                {p}
              </p>
            ))}
          </div>
        </details>
      </div>
    </section>
  )
}
