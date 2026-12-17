extends Node
## Manages Rupees (₹), Gems, Founder Equity (%), boosts, and Indian currency notation.

const BASE_OFFLINE_CAP_SECONDS: int = 7200       # 2 hours base cap
const EXTENDED_OFFLINE_CAP_SECONDS: int = 21600  # 6 hours upgraded / VIP cap

var rupees: float = 500.0
var lifetime_rupees: float = 500.0
var gems: int = 25
var founder_equity_pct: float = 0.0  # Permanent prestige currency earned via IPO

var ad_revenue_boost_remaining: float = 0.0      # 2x cash for 10 min
var staff_speed_boost_remaining: float = 0.0     # +50% staff speed for 5 min
var festival_multiplier: float = 1.0             # 2x during Diwali / Holi / Cricket
var has_vip_pass: bool = false                   # 1.5x permanent income + 6h offline cap
var offline_cap_upgraded: bool = false

var passive_income_per_sec: float = 0.0

func _process(delta: float) -> void:
	if ad_revenue_boost_remaining > 0.0:
		ad_revenue_boost_remaining = max(0.0, ad_revenue_boost_remaining - delta)
	if staff_speed_boost_remaining > 0.0:
		staff_speed_boost_remaining = max(0.0, staff_speed_boost_remaining - delta)
	if passive_income_per_sec > 0.0:
		add_rupees(passive_income_per_sec * get_global_income_multiplier() * delta, false)

func get_global_income_multiplier() -> float:
	var equity_mult := 1.0 + (founder_equity_pct * 0.25)
	var ad_mult := 2.0 if ad_revenue_boost_remaining > 0.0 else 1.0
	var vip_mult := 1.5 if has_vip_pass else 1.0
	var garage_mult := 1.0 + GameManager.get_garage_prestige_bonus()
	return equity_mult * ad_mult * vip_mult * festival_multiplier * garage_mult

func add_rupees(amount: float, emit_popup: bool = true) -> void:
	if amount <= 0.0:
		return
	rupees += amount
	lifetime_rupees += amount
	EventBus.currency_changed.emit(rupees, gems, founder_equity_pct)
	if emit_popup:
		EventBus.cash_collected.emit(amount, Vector3.ZERO, false)

func spend_rupees(amount: float) -> bool:
	if rupees < amount:
		return false
	rupees -= amount
	EventBus.currency_changed.emit(rupees, gems, founder_equity_pct)
	return true

func add_gems(amount: int) -> void:
	gems += amount
	EventBus.currency_changed.emit(rupees, gems, founder_equity_pct)

func calculate_pending_ipo_equity() -> float:
	if lifetime_rupees < 50000.0:
		return 0.0
	return maxf(5.0, floor(sqrt(lifetime_rupees / 25000.0) * 5.0))

func execute_ipo_prestige() -> bool:
	var gained := calculate_pending_ipo_equity()
	if gained <= 0.0:
		return false
	founder_equity_pct += gained
	rupees = 500.0
	passive_income_per_sec = 0.0
	GameManager.reset_empire_for_ipo()
	EventBus.currency_changed.emit(rupees, gems, founder_equity_pct)
	EventBus.ipo_triggered.emit(founder_equity_pct, get_global_income_multiplier())
	SaveManager.save_game()
	return true

func calculate_offline_earnings(seconds_away: int) -> float:
	var cap := EXTENDED_OFFLINE_CAP_SECONDS if (has_vip_pass or offline_cap_upgraded) else BASE_OFFLINE_CAP_SECONDS
	var clamped_sec := mini(maxi(seconds_away, 0), cap)
	return passive_income_per_sec * get_global_income_multiplier() * float(clamped_sec) * 0.75

static func format_inr(value: float) -> String:
	if value >= 10000000.0:
		return "₹%.2fCr" % (value / 10000000.0)
	elif value >= 100000.0:
		return "₹%.2fL" % (value / 100000.0)
	elif value >= 1000.0:
		return "₹%.1fK" % (value / 1000.0)
	return "₹%d" % int(round(value))

