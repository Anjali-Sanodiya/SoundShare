#![cfg(test)]
use super::*;
use soroban_sdk::{Env, String};
use soroban_sdk::testutils::Address as _;

#[test]
fn test_register_artist() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);

    let addr = soroban_sdk::Address::generate(&env);
    client.register_artist(&addr, &String::from_str(&env, "Drake"));

    let artist = client.get_artist(&addr);
    assert_eq!(artist.name, String::from_str(&env, "Drake"));
    assert_eq!(artist.total_tracks, 0);
}

#[test]
fn test_register_track() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);

    let artist = soroban_sdk::Address::generate(&env);
    client.register_artist(&artist, &String::from_str(&env, "Artist1"));

    let track_id = client.register_track(
        &artist,
        &String::from_str(&env, "Midnight Vibes"),
        &1000i128,
        &10i128,
        &7000u32,
    );

    assert_eq!(track_id, 1);

    let track = client.get_track(&track_id);
    assert_eq!(track.title, String::from_str(&env, "Midnight Vibes"));
    assert_eq!(track.total_shares, 1000);
    assert_eq!(track.shares_sold, 0);
    assert_eq!(track.share_price, 10);
    assert_eq!(track.revenue_split_bps, 7000);
    assert!(track.active);
    assert_eq!(track.total_revenue, 0);
}

#[test]
fn test_buy_shares() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);

    let artist = soroban_sdk::Address::generate(&env);
    let investor = soroban_sdk::Address::generate(&env);

    client.register_artist(&artist, &String::from_str(&env, "Artist1"));
    let track_id = client.register_track(
        &artist, &String::from_str(&env, "Song"), &1000i128, &10i128, &7000u32,
    );

    client.buy_shares(&investor, &track_id, &100i128);

    assert_eq!(client.get_investor_shares(&track_id, &investor), 100);

    let track = client.get_track(&track_id);
    assert_eq!(track.shares_sold, 100);
}

#[test]
fn test_distribute_revenue() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);

    let artist = soroban_sdk::Address::generate(&env);
    let investor = soroban_sdk::Address::generate(&env);
    let distributor = soroban_sdk::Address::generate(&env);

    client.register_artist(&artist, &String::from_str(&env, "Artist1"));
    let track_id = client.register_track(
        &artist, &String::from_str(&env, "Song"), &1000i128, &10i128, &5000u32,
    );
    client.buy_shares(&investor, &track_id, &500i128);

    client.distribute_revenue(&distributor, &track_id, &10000i128);

    let track = client.get_track(&track_id);
    assert_eq!(track.total_revenue, 10000);
    assert_eq!(track.shares_sold, 500);
}

#[test]
fn test_multiple_investors() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);

    let artist = soroban_sdk::Address::generate(&env);
    let inv1 = soroban_sdk::Address::generate(&env);
    let inv2 = soroban_sdk::Address::generate(&env);

    client.register_artist(&artist, &String::from_str(&env, "Artist1"));
    let track_id = client.register_track(
        &artist, &String::from_str(&env, "Song"), &1000i128, &10i128, &5000u32,
    );

    client.buy_shares(&inv1, &track_id, &300i128);
    client.buy_shares(&inv2, &track_id, &200i128);

    assert_eq!(client.get_investor_shares(&track_id, &inv1), 300);
    assert_eq!(client.get_investor_shares(&track_id, &inv2), 200);

    let track = client.get_track(&track_id);
    assert_eq!(track.shares_sold, 500);
}

#[test]
fn test_get_artist_tracks() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);

    let artist = soroban_sdk::Address::generate(&env);
    client.register_artist(&artist, &String::from_str(&env, "Artist1"));

    client.register_track(
        &artist, &String::from_str(&env, "Song1"), &100i128, &10i128, &5000u32,
    );
    client.register_track(
        &artist, &String::from_str(&env, "Song2"), &200i128, &5i128, &6000u32,
    );

    let tracks = client.get_artist_tracks(&artist);
    assert_eq!(tracks.len(), 2);
}

#[test]
fn test_track_count() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);

    assert_eq!(client.get_track_count(), 0);

    let artist = soroban_sdk::Address::generate(&env);
    client.register_artist(&artist, &String::from_str(&env, "A"));
    client.register_track(
        &artist, &String::from_str(&env, "T1"), &100i128, &1i128, &5000u32,
    );
    assert_eq!(client.get_track_count(), 1);

    client.register_track(
        &artist, &String::from_str(&env, "T2"), &100i128, &1i128, &5000u32,
    );
    assert_eq!(client.get_track_count(), 2);
}

#[test]
#[should_panic(expected = "not enough shares available")]
fn test_buy_shares_too_many() {
    let env = Env::default();
    env.mock_all_auths();
    let contract_id = env.register(Contract, ());
    let client = ContractClient::new(&env, &contract_id);

    let artist = soroban_sdk::Address::generate(&env);
    let investor = soroban_sdk::Address::generate(&env);

    client.register_artist(&artist, &String::from_str(&env, "Artist1"));
    let track_id = client.register_track(
        &artist, &String::from_str(&env, "Song"), &100i128, &10i128, &7000u32,
    );

    client.buy_shares(&investor, &track_id, &200i128);
}
