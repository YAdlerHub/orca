import { PRODUCT_BRAND } from '../../../../../../shared/brand/product-brand'
import { translate } from '@/i18n/i18n'
import type { Translate } from '@/i18n/use-translate'

export type ResourceOwnerKey = 'orca' | 'browsers' | 'agents' | 'yourProcesses' | 'teammates'

export function resourceOwnerLabels(t: Translate = translate): Record<ResourceOwnerKey, string> {
  const appName = PRODUCT_BRAND.productName
  return {
    orca: t('resourceManager.owner.orca', '{{appName}}', { appName }),
    browsers: t('resourceManager.owner.browser', 'Browser'),
    agents: t('resourceManager.owner.agents', 'Agents'),
    yourProcesses: t('resourceManager.owner.otherTerminals', 'Other terminals'),
    teammates: t('resourceManager.owner.teammates', 'Teammates')
  }
}
