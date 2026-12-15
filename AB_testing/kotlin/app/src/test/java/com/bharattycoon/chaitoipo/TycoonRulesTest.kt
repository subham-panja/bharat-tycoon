package com.bharattycoon.chaitoipo

import com.bharattycoon.chaitoipo.model.BharatCatalog
import com.bharattycoon.chaitoipo.model.formatINR
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class TycoonRulesTest {
    @Test
    fun formatInrHandlesUnits() {
        assertEquals("₹500", formatINR(500.0))
        assertEquals("₹2.5K", formatINR(2500.0))
        assertEquals("₹1.50L", formatINR(150_000.0))
        assertEquals("₹2.00Cr", formatINR(2_00_00_000.0))
    }

    @Test
    fun catalogHasFiveZonesAndFiveVehicles() {
        assertEquals(5, BharatCatalog.zones.size)
        assertEquals(5, BharatCatalog.vehicles.size)
        assertEquals(6, BharatCatalog.createPadsForZone(0).size)
        assertTrue(BharatCatalog.zones.first().unlockCost == 0.0)
    }
}
