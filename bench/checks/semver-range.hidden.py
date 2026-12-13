import pytest
from semver_range import satisfies as s, max_satisfying as m
@pytest.mark.parametrize('v,r,x', [
 ('1.2.3','1.2.3',True),('1.2.4','^1.2.3',True),('2.0.0','^1.2.3',False),('0.2.5','^0.2.3',True),('0.3.0','^0.2.3',False),
 ('0.0.4','^0.0.3',False),('1.2.9','~1.2.3',True),('1.3.0','~1.2.3',False),('1.9.9','1.x',True),('2.0.0','1.x',False),
 ('3.4.5','*',True),('3.4.5','',True),('1.2.3','1.2.3 - 2.3.4',True),('2.3.5','1.2.3 - 2.3.4',False),('2.3.9','1.2 - 2.3',True),
 ('2.4.0','1.2 - 2.3',False),('1.5.0','>=1.2.0 <2.0.0',True),('2.0.0','>=1.2.0 <2.0.0',False),('3.0.0','<1.0.0 || >=3.0.0',True),
 ('1.2.3-beta.2','^1.2.3-beta.1',True),('1.2.4-beta.1','^1.2.3-beta.1',False),('1.2.3-alpha','<1.2.3',False),
 ('1.2.3-beta.10','>1.2.3-beta.2',True),('1.2.3-beta.2','>1.2.3-beta.10',False),('1.0.0-rc.1','>=1.0.0-beta',True),
 ('1.0.0','~1',True),('1.9.0','~1',True),('2.0.0','~1',False),('0.1.0','^0',True),('1.0.0','^0',False)])
def test_satisfies(v, r, x): assert s(v, r) is x
def test_max(): assert m(['1.2.3','1.2.4','1.3.0-beta','2.0.0'], '^1.2.0') == '1.2.4'
def test_max_none(): assert m(['0.1.0'], '>=1') is None
def test_invalid():
    with pytest.raises(ValueError): s('1.2', '*')
