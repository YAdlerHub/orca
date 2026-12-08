import { useEffect, useState } from 'react'
import { Pressable, Text, TextInput, View } from 'react-native'

import { useMobileTranslation } from '../i18n/use-mobile-translation'
import { SettingsScreen } from '../settings/settings-screen-frame'
import { spacing } from '../theme/mobile-theme'
import { themedStyleSheet, useThemedStyles } from '../theme/themed-styles'
import { decideHandoff, searchCompanion } from './ring-companion'
import { readCompanionReport, writeCompanionReport } from './ring-companion-file'
import type { RingStatusReport } from '../../../src/shared/ring/ring-status-report'

export function RingCompanionScreen({
  onBack,
  seed
}: {
  onBack: () => void
  seed?: RingStatusReport | null
}) {
  const t = useMobileTranslation()
  const styles = useThemedStyles(stylesSheet)
  const [report, setReport] = useState<RingStatusReport | null>(seed ?? null)
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (seed) {
      return
    }
    void readCompanionReport()
      .then((stored) => {
        if (stored) {
          setReport(stored)
        }
      })
      .catch(() => setError(t('ring.companion.unreadable', 'Could not read the ring report.')))
  }, [seed, t])

  const shown = report ? searchCompanion(report, query) : null
  const decide = (id: string, decision: 'approve' | 'reject'): void => {
    if (!report) {
      return
    }
    const next = decideHandoff(report, id, decision)
    setReport(next)
    void writeCompanionReport(next).catch(() =>
      setError(t('ring.companion.unreadable', 'Could not read the ring report.'))
    )
  }

  return (
    <SettingsScreen title={t('ring.companion.title', 'Ring')} onBack={onBack}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!report && !error ? (
        <Text style={styles.empty}>
          {t(
            'ring.companion.empty',
            'Copy a ring report onto this phone to see nodes, notes, and handoffs.'
          )}
        </Text>
      ) : null}
      {shown ? (
        <View style={styles.stack}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('ring.companion.search', 'Search notes')}
            accessibilityLabel={t('ring.companion.search', 'Search notes')}
            style={styles.input}
          />
          <Text style={styles.heading}>{t('ring.companion.nodes', 'Nodes')}</Text>
          {report?.nodes.map((node) => (
            <Text key={node.id} style={styles.row}>
              {node.label} · {node.health}
            </Text>
          ))}
          <Text style={styles.heading}>{t('ring.companion.notes', 'Notes')}</Text>
          {shown.memory.length === 0 ? (
            <Text style={styles.empty}>{t('ring.companion.noNotes', 'No matching notes.')}</Text>
          ) : (
            shown.memory.map((note) => (
              <Text key={note.id} style={styles.row}>
                {note.title}
                {'\n'}
                {note.snippet}
              </Text>
            ))
          )}
          <Text style={styles.heading}>{t('ring.companion.handoffs', 'Handoffs')}</Text>
          {report?.handoffs.map((handoff) => (
            <View key={handoff.id} style={styles.card}>
              <Text style={styles.row}>
                {handoff.task}
                {'\n'}
                {handoff.state} · {handoff.capabilityId}
              </Text>
              {handoff.state === 'proposed' ? (
                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => decide(handoff.id, 'approve')}
                  >
                    <Text style={styles.action}>{t('ring.companion.approve', 'Approve')}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => decide(handoff.id, 'reject')}
                  >
                    <Text style={styles.action}>{t('ring.companion.reject', 'Reject')}</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </SettingsScreen>
  )
}

const stylesSheet = themedStyleSheet((colors) => ({
  stack: { gap: spacing.md },
  heading: { color: colors.textSecondary, fontSize: 13, marginTop: spacing.sm },
  row: { color: colors.textPrimary, fontSize: 15 },
  empty: { color: colors.textSecondary, fontSize: 15 },
  error: { color: colors.statusRed, fontSize: 15 },
  input: {
    borderColor: colors.inputBorder,
    borderWidth: 1,
    borderRadius: 8,
    color: colors.textPrimary,
    fontSize: 15,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  card: { gap: spacing.xs },
  actions: { flexDirection: 'row', gap: spacing.md },
  action: { color: colors.textPrimary, fontSize: 15, textDecorationLine: 'underline' }
}))
