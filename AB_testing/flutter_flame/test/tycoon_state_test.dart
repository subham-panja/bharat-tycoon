import 'package:flutter_test/flutter_test.dart';
import 'package:bharat_tycoon_flutter/game/tycoon_state.dart';

void main() {
  test('formatINR formats rupees, thousands, lakhs, and crores', () {
    expect(formatINR(500), '₹500');
    expect(formatINR(2500), '₹2.5K');
    expect(formatINR(150000), '₹1.50L');
    expect(formatINR(20000000), '₹2.00Cr');
  });

  test('catalog defines 5 zones, 5 vehicles, and 6 pads per zone', () {
    expect(BharatData.zones.length, 5);
    expect(BharatData.vehicles.length, 5);
    expect(BharatData.createPadsForZone(0).length, 6);
  });
}
