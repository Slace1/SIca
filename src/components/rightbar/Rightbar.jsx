import "./rightbar.css"
import Online from "../online/Online"
import { Info, LocationCity, BurstMode, Description, CardGiftcard } from "@mui/icons-material"
import { Users, Posts, qui } from "../../dummyData"
import Avatar from "../Avatar"


export default function Rightbar({ profile, user }) {
    const HomeRightBar = () => {
        return (
            <>
                <div className="rightbarHome">
                    <div className="rightbarWrapper">
                        <div className="birthdayContainer">
                            <CardGiftcard htmlColor="#d851c6" className="birthdayImg" />
                            <span className="birthdayText">
                                <b>Kanel</b> and <b>2 other friends</b> have a birthday today
                            </span>
                        </div>
                    </div>

                    <a href="#events" className="rightbarAd" aria-label="Blind listening night, see the events">
                        <svg viewBox="0 0 300 220" width="100%"><defs><linearGradient id="rad" x2="1" y2="1"><stop stopColor="#8cd0ef" /><stop offset="1" stopColor="#d380c8" /></linearGradient></defs><rect width="300" height="220" rx="16" fill="url(#rad)" /><path d="M0 130Q40 70 80 130T160 130T240 130T320 130" fill="none" stroke="#fff" strokeWidth="5" /><path d="M0 140Q40 200 80 140T160 140T240 140T320 140" fill="none" stroke="#CE1B5F" strokeWidth="4" /><text x="20" y="46" fontFamily="Kalam" fontWeight="700" fontSize="28" fill="#0d2f42">Blind listening night</text><text x="20" y="202" fontFamily="Kalam" fontSize="19" fill="#0d2f42">Ten tracks, no names, one vote</text></svg>
                    </a>
                    <h4 className="rightbarTitle">Online Friends</h4>
                    <ul className="rightbarFriendList">
                        {Users.slice(0, 5).map(u => (
                            <Online key={u.id} user={u} />
                        ))}
                    </ul>
                </div>
            </>
        )
    }
    const ProfileRightBar = () => {
        return (
            <>
                <div className="rightbarWrapperProfile">
                    <div className="share">
                        <div className="shareWrapper">
                            <div className="rightbarIcons">
                                <div className="rightbarIconItem">
                                    <Info htmlColor="#E57E72" className="shareIcon" />
                                </div>
                                <h4 className="rightbarTitle">User information</h4>
                            </div>
                            <div className="rightbarInfo">
                                <div className="rightbarInfoItem">
                                    <LocationCity htmlColor="#33BAFF" className="shareIcon" />
                                    <span className="rightbarInfoKey">City:</span>
                                    <span className="rightbarInfoValue">{user.city}</span>
                                </div>
                                <div className="rightbarInfoItem">
                                    <BurstMode htmlColor="#33BAFF" className="shareIcon" />
                                    <span className="rightbarInfoKey">From:</span>
                                    <span className="rightbarInfoValue">{user.from}</span>
                                </div>
                                <div className="rightbarInfoItem">
                                    <Description htmlColor="#33BAFF" className="shareIcon" />
                                    <span className="rightbarInfoKey">Description:</span>
                                    <span className="rightbarInfoValue">{user.bio || user.desc}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <h4 className="rightbarTitle">Favorite Artists</h4>
                    <div className="rightbarFollowings">
                        {[...new Set(Posts.map(p => p.userId))].filter(i => i !== user.id).slice(0, 4).map(i => (
                            <a className="rightbarFollowing" key={i} href={"#profile-" + i}>
                                <Avatar user={qui(i)} className="rightbarFollowingImg" />
                                <span className="rightbarFollowingName">{qui(i).username}</span>
                            </a>
                        ))}
                    </div>
                </div>
            </>
        )
    }
    return (
        <div className="rightbar">
            <div className="rightbarWrapper">
                {profile ? <ProfileRightBar /> : <HomeRightBar />}
            </div>
        </div>
    )
}