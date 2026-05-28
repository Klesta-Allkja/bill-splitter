import { useState, useEffect } from "react";

const initialMembers = [
  {
    id: 12345,
    name: "Megi",
    image: "https://i.pravatar.cc/48?u=118836",
    balance: -4,
  },
  {
    id: 23456,
    name: "Herta",
    image: "https://i.pravatar.cc/48?u=933372",
    balance: 15,
  },
  {
    id: 34567,
    name: "Rea",
    image: "https://i.pravatar.cc/48?u=499476",
    balance: 0,
  },
];

function Button({ children, onClick }) {
  return (
    <button className="button" onClick={onClick}>
      {children}
    </button>
  );
}

export default function App() {
  const [members, setMembers] = useState(() => {
    const stored = JSON.parse(localStorage.getItem("members"));
    return stored || initialMembers;
  });

  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);

  useEffect(() => {
    localStorage.setItem("members", JSON.stringify(members));
  }, [members]);

  function handleShowAddMember() {
    setShowAddMember((show) => !show);
  }

  function handleAddMember(member) {
    setMembers((members) => [...members, member]);
    setShowAddMember(false);
  }

  function handleDeleteMember(id) {
    setMembers((members) => members.filter((member) => member.id !== id));
    if (selectedMember?.id === id) setSelectedMember(null);
  }

  function handleSelection(member) {
    setSelectedMember((cur) => (cur?.id === member.id ? null : member));
    setShowAddMember(false);
  }

  function handleSplitBill(value) {
    setMembers((members) =>
      members.map((member) =>
        member.id === selectedMember.id
          ? { ...member, balance: member.balance + value }
          : member,
      ),
    );
    setSelectedMember(null);
  }

  return (
    <div className="app">
      <div className="sidebar">
        <MembersList
          members={members}
          selectedMember={selectedMember}
          onSelection={handleSelection}
          onDeleteMember={handleDeleteMember}
        />
        {showAddMember && <FormAddMember onAddMember={handleAddMember} />}
        <Button onClick={handleShowAddMember}>
          {showAddMember ? "Close" : "Add New Member"}
        </Button>
      </div>

      {selectedMember && (
        <FormSplitBill
          key={selectedMember.id}
          selectedMember={selectedMember}
          onSplitBill={handleSplitBill}
        />
      )}
    </div>
  );
}

function MembersList({ members, onSelection, selectedMember, onDeleteMember }) {
  return (
    <ul>
      {members.map((member) => (
        <Member
          member={member}
          key={member.id}
          selectedMember={selectedMember}
          onSelection={onSelection}
          onDeleteMember={onDeleteMember}
        />
      ))}
    </ul>
  );
}

function Member({ member, onSelection, selectedMember, onDeleteMember }) {
  const isSelected = selectedMember?.id === member.id;

  return (
    <li className={isSelected ? "selected" : ""}>
      <img src={member.image} alt={member.name} />
      <h3>{member.name}</h3>

      {member.balance < 0 && (
        <p className="red">
          You owe {member.name} {Math.abs(member.balance)}€
        </p>
      )}
      {member.balance > 0 && (
        <p className="green">
          {member.name} owes you {Math.abs(member.balance)}€
        </p>
      )}
      {member.balance === 0 && <p>You and {member.name} are even</p>}

      <Button onClick={() => onSelection(member)}>
        {isSelected ? "Close" : "Select"}
      </Button>
      <Button onClick={() => onDeleteMember(member.id)}>Delete</Button>
    </li>
  );
}

function FormAddMember({ onAddMember }) {
  const [name, setName] = useState("");
  const [image, setImage] = useState("https://i.pravatar.cc/48");

  function handleSubmit(e) {
    e.preventDefault();
    if (!name || !image) return;

    const id = crypto.randomUUID();
    const newMember = { id, name, image: `${image}?u=${id}`, balance: 0 };

    onAddMember(newMember);
    setName("");
    setImage("https://i.pravatar.cc/48");
  }

  return (
    <form className="form-add-member" onSubmit={handleSubmit}>
      <label>🤼 Member name</label>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <label>👩🏻 Image URL 👦🏻</label>
      <input
        type="text"
        value={image}
        onChange={(e) => setImage(e.target.value)}
      />
      <Button>Add</Button>
    </form>
  );
}

function FormSplitBill({ selectedMember, onSplitBill }) {
  const [bill, setBill] = useState("");
  const [paidByUser, setPaidByUser] = useState("");
  const paidByMember = bill ? bill - paidByUser : "";
  const [whoIsPaying, setWhoIsPaying] = useState("user");

  function handleSubmit(e) {
    e.preventDefault();
    if (!bill || !paidByUser) return;

    onSplitBill(whoIsPaying === "user" ? paidByMember : -paidByUser);

    setBill("");
    setPaidByUser("");
    setWhoIsPaying("user");
  }

  return (
    <form className="form-split-bill" onSubmit={handleSubmit}>
      <h2>Split a bill with {selectedMember.name}</h2>

      <label>💰 Bill Value</label>
      <input
        type="number"
        value={bill}
        onChange={(e) => setBill(Number(e.target.value))}
      />

      <label>💰 Your expense</label>
      <input
        type="number"
        value={paidByUser}
        onChange={(e) =>
          setPaidByUser(
            Number(e.target.value) > bill ? paidByUser : Number(e.target.value),
          )
        }
      />

      <label>💰 {selectedMember.name}'s expense</label>
      <input type="number" disabled value={paidByMember} />

      <label>💰 Who is paying the bill</label>
      <select
        value={whoIsPaying}
        onChange={(e) => setWhoIsPaying(e.target.value)}
      >
        <option value="user">You</option>
        <option value="member">{selectedMember.name}</option>
      </select>

      <Button>Split Bill</Button>
    </form>
  );
}
