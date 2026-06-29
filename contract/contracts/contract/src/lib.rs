#![no_std]
use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, String, Symbol, Vec};

#[contracttype]
pub enum DataKey {
    Artist(Address),
    Track(u64),
    Investor(u64, Address),
    TrackCount,
    ArtistTracks(Address),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Artist {
    pub name: String,
    pub total_tracks: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Track {
    pub artist: Address,
    pub title: String,
    pub total_shares: i128,
    pub shares_sold: i128,
    pub share_price: i128,
    pub revenue_split_bps: u32,
    pub total_revenue: i128,
    pub active: bool,
}

#[contract]
pub struct Contract;

#[contractimpl]
impl Contract {
    /// Register a new artist
    pub fn register_artist(env: Env, address: Address, name: String) {
        address.require_auth();
        let artist = Artist { name: name.clone(), total_tracks: 0 };
        env.storage().persistent().set(&DataKey::Artist(address.clone()), &artist);
        #[allow(deprecated)]
        env.events().publish(
            (Symbol::new(&env, "artist_registered"),),
            (address, name),
        );
    }

    /// Register a new track with share parameters
    pub fn register_track(
        env: Env,
        artist: Address,
        title: String,
        total_shares: i128,
        share_price: i128,
        revenue_split_bps: u32,
    ) -> u64 {
        artist.require_auth();
        let mut count: u64 = env.storage().instance().get(&DataKey::TrackCount).unwrap_or(0);
        count += 1;
        env.storage().instance().set(&DataKey::TrackCount, &count);

        let track = Track {
            artist: artist.clone(),
            title: title.clone(),
            total_shares,
            shares_sold: 0,
            share_price,
            revenue_split_bps,
            total_revenue: 0,
            active: true,
        };
        env.storage().persistent().set(&DataKey::Track(count), &track);

        let mut artist_tracks: Vec<u64> = env.storage().persistent()
            .get(&DataKey::ArtistTracks(artist.clone())).unwrap_or(Vec::new(&env));
        artist_tracks.push_back(count);
        env.storage().persistent().set(&DataKey::ArtistTracks(artist.clone()), &artist_tracks);

        let mut artist_data: Artist = env.storage().persistent()
            .get(&DataKey::Artist(artist.clone())).expect("artist not found");
        artist_data.total_tracks += 1;
        env.storage().persistent().set(&DataKey::Artist(artist), &artist_data);

        #[allow(deprecated)]
        env.events().publish(
            (Symbol::new(&env, "track_registered"),),
            (count, title, total_shares, share_price, revenue_split_bps),
        );
        count
    }

    /// Purchase shares in a track as an investor
    pub fn buy_shares(env: Env, investor: Address, track_id: u64, shares: i128) {
        investor.require_auth();
        let mut track: Track = env.storage().persistent()
            .get(&DataKey::Track(track_id)).expect("track not found");
        assert!(track.active, "track is not active");
        assert!(track.shares_sold + shares <= track.total_shares, "not enough shares available");

        track.shares_sold += shares;
        env.storage().persistent().set(&DataKey::Track(track_id), &track);

        let key = DataKey::Investor(track_id, investor.clone());
        let existing: i128 = env.storage().persistent().get(&key).unwrap_or(0);
        env.storage().persistent().set(&key, &(existing + shares));

        #[allow(deprecated)]
        env.events().publish(
            (Symbol::new(&env, "shares_purchased"),),
            (track_id, investor, shares),
        );
    }

    /// Distribute streaming revenue between artist and investors
    pub fn distribute_revenue(env: Env, distributor: Address, track_id: u64, total_amount: i128) {
        distributor.require_auth();
        let mut track: Track = env.storage().persistent()
            .get(&DataKey::Track(track_id)).expect("track not found");
        assert!(track.active, "track is not active");
        assert!(track.shares_sold > 0, "no shares have been sold");

        let investor_cut = (total_amount * track.revenue_split_bps as i128) / 10000;
        let artist_cut = total_amount - investor_cut;

        track.total_revenue += total_amount;
        env.storage().persistent().set(&DataKey::Track(track_id), &track);

        #[allow(deprecated)]
        env.events().publish(
            (Symbol::new(&env, "revenue_distributed"),),
            (track_id, total_amount, investor_cut, artist_cut),
        );
    }

    /// Get artist profile
    pub fn get_artist(env: Env, address: Address) -> Artist {
        env.storage().persistent().get(&DataKey::Artist(address)).expect("artist not found")
    }

    /// Get track details
    pub fn get_track(env: Env, track_id: u64) -> Track {
        env.storage().persistent().get(&DataKey::Track(track_id)).expect("track not found")
    }

    /// Get investor's share count for a track
    pub fn get_investor_shares(env: Env, track_id: u64, investor: Address) -> i128 {
        env.storage().persistent().get(&DataKey::Investor(track_id, investor)).unwrap_or(0)
    }

    /// Get all track IDs for an artist
    pub fn get_artist_tracks(env: Env, artist: Address) -> Vec<u64> {
        env.storage().persistent().get(&DataKey::ArtistTracks(artist)).unwrap_or(Vec::new(&env))
    }

    /// Get total number of registered tracks
    pub fn get_track_count(env: Env) -> u64 {
        env.storage().instance().get(&DataKey::TrackCount).unwrap_or(0)
    }
}

mod test;
