import { useState, useEffect } from 'react'
import AdaptiveSwapForm from '../AdaptiveSwapForm'
import HomeScreen from './HomeScreen'
import ChallengesScreen from './ChallengesScreen'
import InviteFriends from './InviteFriends'
import ImpactScreen from './ImpactScreen'
import { ProfileHome, EditProfile, Achievements, Settings } from './ProfileScreens'

const CHALLENGES = [
  { id: 1, icon: '♻️', title: 'No Plastic Day', desc: 'Avoid single-use plastics', pts: 50 },
  { id: 2, icon: '💡', title: 'Save Energy', desc: 'Turn off unused lights', pts: 20 },
  { id: 3, icon: '🚿', title: 'Shorter Shower', desc: 'Save water with a 5-min shower', pts: 30 },
  { id: 4, icon: '🚌', title: 'Public Transport', desc: 'Choose greener transport', pts: 40 },
  { id: 5, icon: '🥗', title: 'Plant-Based Meal', desc: 'Try a plant-based meal', pts: 30 },
]

const REWARDS = [
  { id: 1, icon: '🌱', title: 'Plant a tree', cost: 1000 },
  { id: 2, icon: '🥤', title: 'Reusable cup', cost: 500 },
  { id: 3, icon: '👜', title: 'Eco tote bag', cost: 400 },
  { id: 4, icon: '🌊', title: 'Ocean cleanup', cost: 300 },
]

// Points earned for publishing a swap listing (a design proposal of the team)
const SWAP_PTS = 60

// Ways to earn points, sorted from the most points to the least
const EARN = [
  { id: 'swap', icon: '♻️', title: 'Post an item to swap', pts: SWAP_PTS },
  ...CHALLENGES.map((c) => ({ id: `c${c.id}`, icon: c.icon, title: c.title, pts: c.pts })),
].sort((a, b) => b.pts - a.pts)

// Demo items from other members (not real data)
const COMMUNITY_ITEMS = [
  { id: 1, icon: '📚', title: 'Textbook bundle', owner: 'Sara', condition: 'Good', wants: 'A desk lamp' },
  { id: 2, icon: '🪴', title: 'Indoor plant', owner: 'Omar', condition: 'Like new', wants: 'Gardening tools' },
  { id: 3, icon: '👟', title: 'Running shoes (size 40)', owner: 'Lina', condition: 'Good', wants: 'A water bottle' },
  { id: 4, icon: '🎒', title: 'School backpack', owner: 'Khalid', condition: 'Fair', wants: 'A lunch box' },
]

const TABS = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'swap', label: 'Swap', icon: '♻️' },
  { id: 'challenges', label: 'Challenges', icon: '✓' },
  { id: 'profile', label: 'Profile', icon: '☺' },
]

const HOME_VIEWS = [
  { id: 'home', label: 'Overview' },
  { id: 'impact', label: 'Impact' },
]

const SWAP_VIEWS = [
  { id: 'browse', label: 'Browse items' },
  { id: 'post', label: 'Post an item' },
]

const card = {
  background: 'var(--card)',
  border: '1px solid var(--border)',
  borderRadius: 14,
  padding: 14
}

const hero = {
  background: 'var(--green)',
  color: '#fff',
  borderRadius: 16,
  padding: 18
}

const smallBtn = {
  minHeight: 36,
  padding: '0 14px',
  border: 'none',
  borderRadius: 10,
  background: 'var(--green)',
  color: '#fff',
  cursor: 'pointer'
}

const sectionTitle = {
  fontSize: 13,
  letterSpacing: 1,
  color: 'var(--muted)',
  margin: '22px 0 10px',
  fontWeight: 600
}

function Header({ title, sub }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ color: 'var(--green)', fontWeight: 700 }}>eco-swap</div>
      <h2 style={{ margin: '6px 0 2px' }}>{title}</h2>
      <div style={{ color: 'var(--muted)', fontSize: 14 }}>{sub}</div>
    </div>
  )
}

// Two-option switch used inside Home and Swap so the bottom bar stays small
function Segmented({ label, options, value, onChange }) {
  return (
    <div
      role="group"
      aria-label={label}
      style={{
        display: 'flex',
        background: 'var(--card)',
        borderRadius: 14,
        padding: 4,
        gap: 4,
        marginBottom: 16
      }}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          style={{
            flex: 1,
            minHeight: 44,
            border: 'none',
            borderRadius: 10,
            fontSize: 15,
            cursor: 'pointer',
            background: value === o.id ? 'var(--green)' : 'transparent',
            color: value === o.id ? '#fff' : 'var(--muted)'
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function MainApp({ onSignOut, logFriction, userName, userEmail }) {
  const [tab, setTab] = useState('home')
  const [status, setStatus] = useState({})
  const [points, setPoints] = useState(1240)
  const [redeemed, setRedeemed] = useState([])
  const [listing, setListing] = useState(null)
  const [published, setPublished] = useState(false)
  const [swapView, setSwapView] = useState('browse')
  const [requested, setRequested] = useState([])
  const [contrast, setContrast] = useState(false)
  const [profile, setProfile] = useState({
    name: userName || 'Ghala Alharbi',
    email: userEmail || 'ghala@email.com',
    location: 'Jeddah, Saudi Arabia',
    about: 'Making everyday choices greener',
  })

  // whenever the name / email from sign up or sign in changes, update the profile
  useEffect(() => {
    if (userName || userEmail) {
      setProfile((p) => ({
        ...p,
        name: userName || p.name,
        email: userEmail || p.email,
      }))
    }
  }, [userName, userEmail])

  useEffect(() => {
    const el = document.documentElement
    const update = () => setContrast(el.classList.contains('high-contrast-mode'))
    update()
    const observer = new MutationObserver(update)
    observer.observe(el, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  function toggleContrast() {
    document.querySelector('.adaptive-hud button')?.click()
  }

  const done = CHALLENGES.filter((c) => status[c.id] === 'done').length
  const score = Math.min(100, 78 + done * 2)
  const firstName = profile.name.split(' ')[0] || 'friend'

  function advance(c) {
    const s = status[c.id]

    if (!s) {
      setStatus({ ...status, [c.id]: 'progress' })
    } else if (s === 'progress') {
      setStatus({ ...status, [c.id]: 'done' })
      setPoints(points + c.pts)
    }
  }

  function redeem(r) {
    if (points >= r.cost && !redeemed.includes(r.id)) {
      setPoints(points - r.cost)
      setRedeemed([...redeemed, r.id])
    }
  }

  function startSwap() {
    setListing(null)
    setPublished(false)
    setSwapView('post')
    setTab('swap')
  }

  function publishListing() {
    setPublished(true)
    setPoints((p) => p + SWAP_PTS)
  }

  let content

  if (tab === 'swap') {
    content = (
      <>
        <button
          style={smallBtn}
          onClick={() => setTab('home')}
        >
          Back to Home
        </button>

        <div style={{ marginTop: 14 }}>
          <Segmented
            label="Swap view"
            options={SWAP_VIEWS}
            value={swapView}
            onChange={setSwapView}
          />
        </div>

        {swapView === 'browse' && (
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Items other members want to swap (demo data)
            </div>

            {COMMUNITY_ITEMS.map((it) => {
              const isRequested = requested.includes(it.id)

              return (
                <div
                  key={it.id}
                  style={{ ...card, display: 'flex', alignItems: 'center', gap: 12 }}
                >
                  <div style={{ fontSize: 26 }}>{it.icon}</div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{it.title}</div>

                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                      {it.owner} · {it.condition}
                    </div>

                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                      Wants: {it.wants}
                    </div>
                  </div>

                  <button
                    style={{ ...smallBtn, opacity: isRequested ? 0.5 : 1 }}
                    disabled={isRequested}
                    onClick={() => setRequested([...requested, it.id])}
                  >
                    {isRequested ? 'Requested' : 'Swap'}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <div hidden={swapView !== 'post'}>
          {published ? (
            <div style={{ ...card, marginTop: 14 }} role="status">
              <h2>Listing published!</h2>
              <p>Your item has been added to this demo session.</p>
              <p>You earned +{SWAP_PTS} points. Thank you for making a sustainable choice.</p>
              <button style={smallBtn} onClick={startSwap}>
                Swap another item
              </button>
            </div>
          ) : (
            <>
              <div hidden={!!listing}>
                <AdaptiveSwapForm
                  onError={(error) => {
                    logFriction?.(
                      `Swap validation: ${error.field} - ${error.reason} (Attempt ${error.count})`,
                      0
                    )
                  }}
                  onPublish={(data) => setListing(data)}
                />
              </div>

              {listing && (
                <div style={{ ...card, marginTop: 14 }}>
                  <h2>Review your listing</h2>
                  <p><strong>Item:</strong> {listing.title}</p>
                  <p><strong>Description:</strong> {listing.description}</p>
                  <p><strong>Condition:</strong> {listing.condition}</p>
                  <p><strong>Photo:</strong> {listing.photo?.name}</p>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      style={smallBtn}
                      onClick={() => setListing(null)}
                    >
                      Edit details
                    </button>

                    <button
                      style={smallBtn}
                      onClick={publishListing}
                    >
                      Publish listing
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </>
    )

  } else if (tab === 'home') {
    content = (
      <>
        <Header title={`Hello, ${firstName} 👋`} sub="Small steps, big impact" />

        <Segmented
          label="Home view"
          options={HOME_VIEWS}
          value="home"
          onChange={setTab}
        />

        <HomeScreen
          score={score}
          points={points}
          onChallenge={() => setTab('challenges')}
        />
      </>
    )

  } else if (tab === 'challenges') {
    content = (
      <>
        <Header
          title="Challenges"
          sub="Choose a challenge and earn points"
        />

        <ChallengesScreen
          key="challenges"
          challenges={CHALLENGES}
          status={status}
          onAdvance={advance}
          points={points}
          onInvite={() => setTab('invite')}
        />
      </>
    )

  } else if (tab === 'friends') {
    content = (
      <>
        <Header
          title="Friends challenge"
          sub="Compete with your friends"
        />

        <ChallengesScreen
          key="friends"
          initialTab="Friends"
          challenges={CHALLENGES}
          status={status}
          onAdvance={advance}
          points={points}
          onInvite={() => setTab('invite')}
        />
      </>
    )

  } else if (tab === 'invite') {
    content = (
      <InviteFriends
        onDone={() => setTab('challenges')}
        onHome={() => setTab('home')}
      />
    )

  } else if (tab === 'impact') {
    content = (
      <>
        <Header
          title="Your impact"
          sub="See the difference you are making"
        />

        <Segmented
          label="Home view"
          options={HOME_VIEWS}
          value="impact"
          onChange={setTab}
        />

        <ImpactScreen score={score} />
      </>
    )

  } else if (tab === 'rewards') {
    content = (
      <>
        <Header
          title="Rewards"
          sub="Use your points on real eco rewards"
        />

        <div style={hero}>
          <div style={{ fontSize: 12, opacity: 0.8 }}>
            AVAILABLE POINTS
          </div>

          <div style={{ fontSize: 40, fontWeight: 700 }}>
            {points}
          </div>
        </div>

        <div style={sectionTitle}>WAYS TO EARN POINTS</div>

        <div style={{ display: 'grid', gap: 8 }}>
          {EARN.map((e, i) => (
            <div
              key={e.id}
              style={{ ...card, display: 'flex', alignItems: 'center', gap: 12, padding: 12 }}
            >
              <div style={{ fontSize: 22 }}>{e.icon}</div>

              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{e.title}</div>

                {i === 0 && (
                  <div style={{ fontSize: 12, color: 'var(--green)', fontWeight: 600 }}>
                    Most points
                  </div>
                )}
              </div>

              <div style={{ fontWeight: 700 }}>+{e.pts} pts</div>
            </div>
          ))}
        </div>

        <div style={sectionTitle}>REDEEM YOUR POINTS</div>

        <div style={{ display: 'grid', gap: 10 }}>
          {REWARDS.map((r) => (
            <div
              key={r.id}
              style={{ ...card, display: 'flex', alignItems: 'center', gap: 12 }}
            >
              <div style={{ fontSize: 26 }}>{r.icon}</div>

              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{r.title}</div>

                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {r.cost} pts
                </div>
              </div>

              <button
                style={{
                  ...smallBtn,
                  opacity: points < r.cost || redeemed.includes(r.id) ? 0.5 : 1
                }}
                disabled={points < r.cost || redeemed.includes(r.id)}
                onClick={() => redeem(r)}
              >
                {redeemed.includes(r.id) ? 'Redeemed' : 'Redeem'}
              </button>
            </div>
          ))}
        </div>
      </>
    )

  } else if (tab === 'edit-profile') {
    content = (
      <EditProfile
        profile={profile}
        onSave={setProfile}
        onHome={() => setTab('home')}
      />
    )

  } else if (tab === 'achievements') {
    content = (
      <Achievements
        onBack={() => setTab('profile')}
        onHome={() => setTab('home')}
      />
    )

  } else if (tab === 'settings') {
    content = (
      <Settings
        onBack={() => setTab('profile')}
        onHome={() => setTab('home')}
        highContrast={contrast}
        onToggleContrast={toggleContrast}
      />
    )

  } else {
    content = (
      <ProfileHome
        profile={profile}
        score={score}
        points={points}
        onNavigate={setTab}
        onSignOut={onSignOut}
      />
    )
  }

  const activeTab =
    ['edit-profile', 'achievements', 'settings', 'rewards'].includes(tab) ? 'profile'
      : tab === 'impact' ? 'home'
        : tab === 'friends' || tab === 'invite' ? 'challenges'
          : tab

  return (
    <div style={{ padding: '24px 20px 96px' }}>
      {content}

      <nav style={{
        position: 'fixed',
        bottom: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '100%',
        maxWidth: 420,
        display: 'flex',
        background: 'var(--card)',
        borderTop: '1px solid var(--border)'
      }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              flex: '1 1 0',
              minWidth: 0,
              padding: '6px 2px',
              minHeight: 56,
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              color: activeTab === t.id ? 'var(--green)' : 'var(--muted)',
              fontWeight: activeTab === t.id ? 700 : 400
            }}
          >
            <div style={{ fontSize: 18 }}>{t.icon}</div>
            <div style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{t.label}</div>
          </button>
        ))}
      </nav>
    </div>
  )
}