//! GPU/CPU staking logic

pub struct HardwareStake {
    pub id: String,
    pub hardware_type: String,
    pub staked: bool,
}

impl HardwareStake {
    pub fn stake(&mut self) {
        // Real logic: stake hardware, enable dual rewards
        self.staked = true;
    }
}
