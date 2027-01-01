from datetime import datetime, timedelta, timezone
import unittest
from daily import plan, review, headlines, VN


class DailyTest(unittest.TestCase):
    def setUp(self):
        self.now = datetime(2026, 12, 31, 17, 1, tzinfo=timezone.utc)
        self.old = (self.now - timedelta(minutes=2)).isoformat()
        self.mac = dict(exportedAt=int(self.now.timestamp()*1000))
        self.news = dict(checked=self.now.isoformat())

    def test_local_midnight(self):
        self.assertEqual(plan(dict(checked=self.old), self.mac, self.now), 'rss')
        self.assertEqual(plan(self.news, self.mac, self.now), 'ai')
        self.assertEqual(plan(self.news, self.mac, self.now+timedelta(days=1)), 'wait')
        self.assertEqual(plan(self.news, self.mac, self.now-timedelta(minutes=2)), 'wait')

    def test_completed_only(self):
        d = dict(day='2027-01-01', rssChecked=self.news['checked'], items=[])
        self.news['daily'] = d
        self.assertEqual(plan(self.news, self.mac, self.now), 'ai')
        d.update(completedAt=self.now.isoformat(), items=[dict(impact='done')])
        for hour in [0, 10, 23]:
            wake = self.now+timedelta(hours=hour)
            self.assertEqual(plan(self.news, dict(exportedAt=wake.timestamp()*1000), wake), 'done')
        tomorrow = self.now+timedelta(days=1)
        self.assertEqual(plan(self.news, dict(exportedAt=tomorrow.timestamp()*1000), tomorrow), 'rss')

    def test_numbers_belong_to_cited_headline(self):
        rows = {'1': {'title': 'Fed minutes'}, '2': {'title': 'PMI 49.5'}}
        results = review(rows, lambda _: [
            dict(id='1', impact='Lợi suất 10 năm tăng mạnh.'),
            dict(id='2', impact='PMI ở mức 49,5 cho thấy sản xuất thu hẹp.')])
        self.assertEqual([item['title'] for item in results], ['PMI 49.5'])

    def test_sources_and_failure(self):
        row = dict(title='Test', url='https://example.org/a', published=self.old)
        feed = dict(host='example.org', items=[row, row])
        t = dict(items=[])
        rows = headlines(dict(feeds=[feed]), t, self.now)
        self.assertEqual(len(rows), 1)
        self.assertFalse(headlines(dict(feeds=[feed]), t, self.now+timedelta(days=2)))
        self.assertFalse(headlines(dict(feeds=[dict(feed, cachedAt=self.old)]), t, self.now))
        with self.assertRaises(ValueError):
            review(rows, lambda x: [dict(id='7', impact='A fabricated source')])
        result = review(rows, lambda x: [dict(id='1', impact='An explanation goes here')])
        self.assertEqual(result[0]['url'], row['url'])


if __name__ == '__main__':
    unittest.main()
