import { Accordion, Avatar, Badge, Container, ListGroup, ListItem, SegmentedControl, Switch, Tabs, Text, useToast } from 'dazo-ui'
import { useState } from 'react'
import { ShowcaseSection } from '../components/ShowcaseSection'

const code = `import { Accordion, ListGroup, ListItem, SegmentedControl, Tabs } from 'dazo-ui'

<SegmentedControl accessibilityLabel='Period' defaultValue='week'
  options={[{ label: 'Day', value: 'day' }, { label: 'Week', value: 'week' }, { label: 'Month', value: 'month' }]} />

<Tabs defaultValue='overview'>
  <Tabs.List accessibilityLabel='Project'>
    <Tabs.Tab value='overview' label='Overview' />
    <Tabs.Tab value='issues' label='Issues' badge={12} />
  </Tabs.List>
  <Tabs.Panel value='overview'>…</Tabs.Panel>
  <Tabs.Panel value='issues'>…</Tabs.Panel>
</Tabs>

<Accordion defaultValue='shipping' collapsible>
  <Accordion.Item value='shipping' title='Shipping'>…</Accordion.Item>
</Accordion>

<ListGroup title='Account'>
  <ListItem title='Profile' leading={<Avatar name='Ada' />} trailing='chevron' onPress={…} />
  <ListItem title='Docs' href='https://…' trailing='chevron' />
</ListGroup>`

const sections = ['Overview', 'Issues', 'Pull requests', 'Actions', 'Wiki', 'Security', 'Insights', 'Settings']

export const NavigationSection = (): React.JSX.Element => {
  const [period, setPeriod] = useState('week')
  const [notifications, setNotifications] = useState(true)
  const { toast } = useToast()

  return (
    <ShowcaseSection
      title='Tabs, SegmentedControl, Accordion, ListItem'
      subtitle='In-screen navigation: swipe the tab row when the tabs don’t fit; the accordion animates its height.'
      codeTitle='navigation.tsx'
      code={code}
    >
      <Container gap='xl'>
        <Container gap='sm'>
          <SegmentedControl
            accessibilityLabel='Period'
            value={period}
            onChange={setPeriod}
            options={[
              { label: 'Day', value: 'day' },
              { label: 'Week', value: 'week' },
              { label: 'Month', value: 'month' },
              { label: 'Year', value: 'year' },
            ]}
          />
          <Text variant='caption'>{`Showing this ${period}`}</Text>
        </Container>

        <Tabs defaultValue='Overview'>
          <Tabs.List accessibilityLabel='Project'>
            {sections.map((name) => (
              <Tabs.Tab
                key={name}
                value={name}
                label={name}
                badge={name === 'Issues' ? 12 : undefined}
                disabled={name === 'Security'}
              />
            ))}
          </Tabs.List>
          {sections.map((name) => (
            <Tabs.Panel key={name} value={name}>
              <Container paddingVertical='md'>
                <Text>{`${name}: this panel stays mounted after your first visit.`}</Text>
              </Container>
            </Tabs.Panel>
          ))}
        </Tabs>

        <Accordion defaultValue='shipping' collapsible>
          <Accordion.Item value='shipping' title='Shipping' description='Times and costs'>
            <Text>Orders ship within 2 business days. Shipping is free over $50.</Text>
          </Accordion.Item>
          <Accordion.Item value='returns' title='Returns'>
            <Text>You have 30 days to return an item in its original packaging.</Text>
          </Accordion.Item>
          <Accordion.Item value='warranty' title='Warranty'>
            <Text>Every product comes with a two-year warranty.</Text>
          </Accordion.Item>
        </Accordion>

        <ListGroup title='Account' footer='Changes apply to every device you’re signed in on.'>
          <ListItem
            title='Alex Morgan'
            description='alex@example.com'
            leading={<Avatar name='Alex Morgan' />}
            trailing='chevron'
            onPress={() => toast({ title: 'Profile' })}
          />
          <ListItem
            title='Notifications'
            trailing={<Switch accessibilityLabel='Notifications' checked={notifications} onChange={setNotifications} />}
          />
          <ListItem title='Plan' trailing={<Badge tone='success'>Pro</Badge>} />
          <ListItem title='Documentation' href='https://github.com/ahmedgourmat/dazo-ui' hrefAttrs={{ target: '_blank', rel: 'noopener' }} trailing='chevron' />
        </ListGroup>
      </Container>
    </ShowcaseSection>
  )
}
