//! Integration test for Attestation
#[cfg(test)]
mod tests {
    use super::*;
    use crate::hardware::HardwareProfile;
    use crate::attestation::Attestation;

    #[test]
    fn test_attestation_sign_and_verify() {
        let hw = HardwareProfile::detect();
        let token = Attestation::sign_profile(&hw);
        assert!(Attestation::verify(&token));
    }
}
