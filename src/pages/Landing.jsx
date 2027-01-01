import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { motion } from 'motion/react'
import Archive from '../components/Archive'
import Button from '../components/Button'
import Envelope from '../components/Envelope'
import { item, stagger } from '../animations/variants'
import { sampleLetters } from '../data/letters'
import useApi from '../hooks/useApi'
import { getToken } from '../services/api'

const steps = [
  ['Write', "Capture what you're thinking today."],
  ['Seal', 'Choose when your letter should arrive.'],
  ['Receive', 'Meet the person you used to be.'],
]

export default function Landing() {
  const { hash } = useLocation()
  const { data: saved = [] } = useApi(getToken() ? '/letters' : null)
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  return (
    <>
      <section className="grid min-h-[75svh] items-center gap-16 py-12 md:grid-cols-[1.3fr_1fr]">
        <motion.div variants={stagger} initial="hidden" animate="show">
          <motion.h1 variants={item} className="text-5xl leading-[1.05] md:text-7xl">Some words deserve to travel through time.</motion.h1>
          <motion.p variants={item} className="mt-6 max-w-md leading-7 text-muted">Capture who you are today. Let your future self discover it tomorrow.</motion.p>
          <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
            <Button to="/write">Create your time capsule</Button>
            <Button variant="secondary" onClick={() => document.getElementById('how').scrollIntoView()}>Explore the experience</Button>
          </motion.div>
        </motion.div>
        <div className="relative px-4">
          <div aria-hidden className="rings" />
          <Envelope />
        </div>
      </section>

      <section id="how" className="scroll-mt-8 py-24">
        {steps.map(([name, text], i) => (
          <motion.div key={name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.7 }}
            className={`grid gap-4 border-t border-line py-14 md:grid-cols-2 ${i === 1 ? 'md:text-right' : ''}`}>
            <h2 className={`text-6xl text-gold md:text-8xl ${i === 1 ? 'md:order-2' : ''}`}>{name}</h2>
            <p className="self-end font-display text-3xl italic">{text}</p>
          </motion.div>
        ))}
      </section>

      <section className="py-16">
        <h2 className="mb-10 text-4xl">{saved.length ? 'From your archive' : 'What an archive can hold'}</h2>
        <Archive letters={saved.length ? saved.slice(-2) : sampleLetters} />
      </section>
    </>
  )
}
