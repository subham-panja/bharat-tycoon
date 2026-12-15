extends Node
## Central signal bus for Bharat Tycoon: Chai to IPO

signal currency_changed(rupees: float, gems: int, founder_equity: float)
signal cash_collected(amount: float, world_pos: Vector3, is_vip: bool)
signal pad_purchased(pad_id: String, zone_id: String, cost: float)
signal zone_unlocked(zone_id: String)
signal staff_hired(staff_type: String, zone_id: String)
signal vehicle_unlocked(vehicle_tier: int, vehicle_name: String)

signal risk_event_started(event_type: String, duration: float, payload: Dictionary)
signal risk_event_ended(event_type: String, success: bool, reward_rupees: float)

signal ipo_triggered(new_equity_pct: float, total_multiplier: float)
signal camera_shake_requested(trauma: float)
signal camera_focus_requested(target_pos: Vector3, zoom_delta: float, duration: float)
signal offline_earnings_ready(amount: float, seconds_away: int)
