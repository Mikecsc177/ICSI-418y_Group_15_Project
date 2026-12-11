import { useCallback, useEffect, useRef, useState } from 'react'
import './Studytimer.css'
import thinkRabbit from './assets/think.gif'
import breakRabbit from './assets/break.gif'
import idleRabbit from './assets/idle.gif'

export const TIMER_MODES = [
  {
    id: 'single',
    label: 'Timer',
  },
  {
    id: 'cycle',
    label: 'Timer with Break Blocks',
  }
]


// timer durations
const FIELDS = {
  duration: { label: 'Duration', inputLabel: 'Duration (minutes)', unit: 'minute', min: 1, max: 999 },
  study: { label: 'Study length', inputLabel: 'Study length (minutes)', unit: 'minute', min: 1, max: 999 },
  breakLength: { label: 'Break length', inputLabel: 'Break length (minutes)', unit: 'minute', min: 1, max: 60 },
  rounds: { label: 'Rounds', inputLabel: 'Rounds', unit: 'round', min: 1, max: 12 }
}

function formatTime(ms) {
  const totalSeconds = Math.ceil(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function count(n, unit) {
  return `${n} ${unit}${n === 1 ? '' : 's'}`
}

function parseWhole(text, field) {
  const trimmed = text.trim()


  //rules for data accepeted
  if (trimmed === '') {
    return { error: `${field.label} is required.` }
  }
  if (!/^\d+$/.test(trimmed)) {
    return { error: `${field.label} must be a whole number.` }
  }

  const value = Number(trimmed)
  if (value < field.min) {
    return { error: `${field.label} must be at least ${count(field.min, field.unit)}.` }
  }
  if (value > field.max) {
    return { error: `${field.label} can’t be more than ${count(field.max, field.unit)}.` }
  }
  return { value }
}

function buildPhases(modeId, values) {
  if (modeId === 'single') {
    return [{ kind: 'timer', ms: values.duration * 60000 }]
  }

  const phases = []
  for (let round = 1; round <= values.rounds; round++) {
    phases.push({ kind: 'study', round, ms: values.study * 60000 })
    if (round < values.rounds) {
      phases.push({ kind: 'break', round, ms: values.breakLength * 60000 })
    }
  }
  return phases
}

function phaseText(phase, rounds) {
  if (!phase || phase.kind === 'timer') return ''
  if (phase.kind === 'study') return `Study, round ${phase.round} of ${rounds}`
  return `Break after round ${phase.round}`
}

function NumberField({ id, field, value, onChange, disabled, error }) {
  return (
    <div className="timer__field">
      <label htmlFor={id}>{field.inputLabel}</label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        value={value}
        onChange={event => onChange(event.target.value)}
        disabled={disabled}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="timer__error">
          {error}
        </p>
      )}
    </div>
  )
}

export default function Studytimer({ onSessionEnd }) {
  const [modeId, setModeId] = useState(TIMER_MODES[0].id)
  const [inputs, setInputs] = useState({
    duration: '25',
    study: '25',
    breakLength: '5',
    rounds: '4'
  })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') 
  const [plan, setPlan] = useState(null) 
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [remainingMs, setRemainingMs] = useState(0)
  const [notice, setNotice] = useState('')

  const sessionRef = useRef(null)
  const onSessionEndRef = useRef(onSessionEnd)

  useEffect(() => {
    onSessionEndRef.current = onSessionEnd
  }, [onSessionEnd])

  const endSession = useCallback(outcome => {
    const session = sessionRef.current
    if (!session) return

    const endedAt = new Date()
    let leftMs = 0
    if (outcome === 'stopped') {
      const currentLeft = session.running
        ? Math.max(0, session.endTime - Date.now())
        : session.remaining
      const laterMs = session.phases
        .slice(session.index + 1)
        .reduce((sum, phase) => sum + phase.ms, 0)
      leftMs = currentLeft + laterMs
    }

    sessionRef.current = null
    setPlan(null)
    setPhaseIndex(0)
    setRemainingMs(0)
    setStatus(outcome === 'completed' ? 'done' : 'idle')

    if (outcome === 'stopped') {
      setNotice('Timer stopped.')
    } else if (session.modeId === 'cycle') {
      setNotice(`Study session complete. All ${session.rounds} rounds done.`)
    } else {
      setNotice('Study session complete')
    }

    if (onSessionEndRef.current) {
      onSessionEndRef.current({
        mode: session.modeId,
        plannedMins: Math.round(session.totalMs / 60000),
        actualMins: Math.round((session.totalMs - leftMs) / 60000),
        startedAt: session.startedAt,
        endedAt,
        status: outcome
      })
    }
  }, [])

  useEffect(() => {
    if (status !== 'running') return


    //ticks while running to prevent timer inaccuracy due to connection throttling or other issues
    const intervalId = setInterval(() => {
      const session = sessionRef.current
      if (!session) return

      let leftMs = session.endTime - Date.now()
      if (leftMs > 0) {
        setRemainingMs(leftMs)
        return
      }

      let advanced = false
      while (leftMs <= 0) {
        if (session.index + 1 >= session.phases.length) {
          endSession('completed')
          return
        }
        session.index += 1
        session.endTime += session.phases[session.index].ms
        leftMs = session.endTime - Date.now()
        advanced = true
      }

      setRemainingMs(leftMs)
      if (advanced) {
        const phase = session.phases[session.index]
        setPhaseIndex(session.index)
        setNotice(
          phase.kind === 'break'
            ? 'Study block done. Break Time.'
            : `Break over. Back to studying: round ${phase.round} of ${session.rounds}.`
        )
      }
    }, 250)

    return () => clearInterval(intervalId)
  }, [status, endSession])

  useEffect(() => {
    if (status !== 'running' && status !== 'paused') return

    const originalTitle = document.title
    document.title = `${formatTime(remainingMs)} - Study Rabbit`
    return () => {
      document.title = originalTitle
    }
  }, [status, remainingMs])

  const isActive = status === 'running' || status === 'paused'
  const fieldKeys = modeId === 'single' ? ['duration'] : ['study', 'breakLength', 'rounds']
  const mode = TIMER_MODES.find(m => m.id === modeId)

  function setInput(key, value) {
    setInputs(previous => ({ ...previous, [key]: value }))
  }

  function handleModeChange(newModeId) {
    setModeId(newModeId)
    setErrors({})
    setNotice('')
    setStatus('idle')
  }

  function handleStart(event) {
    event.preventDefault()

    const values = {}
    const newErrors = {}
    for (const key of fieldKeys) {
      const result = parseWhole(inputs[key], FIELDS[key])
      if (result.error) {
        newErrors[key] = result.error
      } else {
        values[key] = result.value
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    const phases = buildPhases(modeId, values)
    const totalMs = phases.reduce((sum, phase) => sum + phase.ms, 0)

    sessionRef.current = {
      modeId,
      phases,
      rounds: values.rounds,
      index: 0,
      totalMs,
      startedAt: new Date(),
      endTime: Date.now() + phases[0].ms,
      remaining: phases[0].ms,
      running: true
    }

    setErrors({})
    setNotice('')
    setPlan({ phases, rounds: values.rounds })
    setPhaseIndex(0)
    setRemainingMs(phases[0].ms)
    setStatus('running')
  }

  function handlePause() {
    const session = sessionRef.current
    if (!session) return

    session.remaining = Math.max(0, session.endTime - Date.now())
    session.running = false
    setRemainingMs(session.remaining)
    setStatus('paused')
  }

  function handleResume() {
    const session = sessionRef.current
    if (!session) return

    session.endTime = Date.now() + session.remaining
    session.running = true
    setStatus('running')
  }


  //preview of first block/timer session
  const previewKey = modeId === 'single' ? 'duration' : 'study'
  const preview = parseWhole(inputs[previewKey], FIELDS[previewKey])
  let clockMs = 0
  if (isActive) {
    clockMs = remainingMs
  } else if (status !== 'done' && preview.value) {
    clockMs = preview.value * 60000
  }

  const currentPhase = plan ? plan.phases[phaseIndex] : null

    return (
    <main className="timer">
      <h1>Study Timer</h1>

      <p className="timer__subtitle">
        A little progress every day.
      </p>

      <form className="timer__form" onSubmit={handleStart} noValidate>

        {/* Animated rabbit */}
        <div className="timer__mascot">
          <img
            className="timer__rabbit"
            src={
              status === 'idle' || status === 'paused'
                ? idleRabbit
                : currentPhase?.kind === 'break' || status === 'done'
                  ? breakRabbit
                  : thinkRabbit
            }
            alt={
              status === 'idle' || status === 'paused'
                ? 'Rabbit relaxing'
                : currentPhase?.kind === 'break' || status === 'done'
                  ? 'Rabbit enjoying a break'
                  : 'Rabbit concentrating'
            }
          />
        </div>

        {/* Main timer card */}
        <div className="timer__card">

          {/* Countdown display */}
          <div className="timer__display">

            <p className="timer__phase">
              {phaseText(currentPhase, plan ? plan.rounds : 0)}
            </p>

            <p
              role="timer"
              aria-label="Time remaining"
              className={`timer__clock${
                status === 'done' ? ' timer__clock--done' : ''
              }`}
            >
              {formatTime(clockMs)}
            </p>

            <p className="timer__motivation">
              {status === 'idle'
                ? 'Ready to focus?'
                : status === 'paused'
                  ? 'Take your time.'
                  : status === 'done'
                    ? 'Great work! You did it.'
                    : currentPhase?.kind === 'break'
                      ? 'A little rest goes a long way.'
                      : "Stay focused. You've got this!"}
            </p>

          </div>

          {/* Timer controls */}
          <div className="timer__actions">

            {!isActive && (
              <button type="submit" className="timer__primary">
                Start
              </button>
            )}

            {status === 'running' && (
              <button
                type="button"
                className="timer__primary"
                onClick={handlePause}
              >
                Pause
              </button>
            )}

            {status === 'paused' && (
              <button
                type="button"
                className="timer__primary"
                onClick={handleResume}
              >
                Resume
              </button>
            )}

            <button
              type="button"
              className="timer__stop"
              disabled={!isActive}
              onClick={() => endSession('stopped')}
            >
              Stop
            </button>

          </div>

          {/* Settings only visible when timer is inactive */}
          {!isActive && (
            <div className="timer__settings">

              <h2>Timer Settings</h2>

              <fieldset className="timer__modes">
                <legend>Mode</legend>

                <div className="timer__mode-options">
                  {TIMER_MODES.map(option => (
                    <label
                      key={option.id}
                      className="timer__mode"
                    >
                      <input
                        type="radio"
                        name="timer-mode"
                        value={option.id}
                        checked={modeId === option.id}
                        onChange={() => handleModeChange(option.id)}
                      />

                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="timer__fields">
                {fieldKeys.map(key => (
                  <NumberField
                    key={key}
                    id={`timer-${key}`}
                    field={FIELDS[key]}
                    value={inputs[key]}
                    onChange={value => setInput(key, value)}
                    disabled={isActive}
                    error={errors[key]}
                  />
                ))}
              </div>

            </div>
          )}

        </div>

        {/* Session notifications */}
        <p role="status" className="timer__notice">
          {notice}
        </p>

      </form>
    </main>
  )
}