import time, pytest
from datetime import datetime as D
from cronnext import next_run
def t(e, a, x): assert next_run(e, D(*a)) == D(*x)
def test_every_min(): t('* * * * *', (2026,1,1,0,0,30), (2026,1,1,0,1))
def test_strictly_after(): t('5 * * * *', (2026,1,1,0,5), (2026,1,1,1,5))
def test_step(): t('*/15 9-17 * * *', (2026,3,2,17,50), (2026,3,3,9,0))
def test_range_step(): t('10-40/10 * * * *', (2026,3,2,5,41), (2026,3,2,6,10))
def test_names(): t('0 12 * jan,Mar MON', (2026,1,31,0,0), (2026,3,2,12,0))
def test_sun7(): t('0 0 * * 7', (2026,12,2,0,0), (2026,12,6,0,0))
def test_dom_or_dow(): t('0 0 13 * FRI', (2026,2,1,0,0), (2026,2,6,0,0))
def test_dom_only(): t('0 0 31 * *', (2026,4,1,0,0), (2026,5,31,0,0))
def test_feb29_fast():
    s = time.time(); r = next_run('0 0 29 2 *', D(2026,3,1)); assert r == D(2028,2,29) and time.time() - s < 1
def test_year_wrap(): t('30 23 31 12 *', (2026,12,31,23,30), (2027,12,31,23,30))
@pytest.mark.parametrize('bad', ['* * * *', '60 * * * *', '* 24 * * *', '* * 0 * *', '*/0 * * * *', 'a * * * *', '* * * 13 *'])
def test_invalid(bad):
    with pytest.raises(ValueError): next_run(bad, D(2026,1,1))
