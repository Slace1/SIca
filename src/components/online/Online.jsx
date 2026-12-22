import Avatar from "../Avatar";
import "./online.css";

export default function Online({ user }) {
    return (
        <li className="rightbarFriends"><a className="rightbarFriend" href={"#profile-" + user.id}>
            <div className="rightbarProfileImgContainer"><Avatar user={user} className="rightbarProfileImg" /><span className="rightbarOnline"></span></div>
            <span className="rightbarUsername">{user.username}</span>
        </a></li>
    );
}
