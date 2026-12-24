import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "shift";
  const stored = [<span>{value}</span>];
  const custom = { shift: () => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>, "public"].shift()}
      bracket={[<span>{value}</span>]["shift"]()}
      parenthesized={(([<span>{value}</span>])["shift"])()}
      nested={[[{ content: <span>{value}</span> }]].shift()}
      spread={[...[<span>{value}</span>]].shift()}
      nestedCall={[[1].map(() => <span>{value}</span>)].shift()}
      attribute={[<div data-value={value} />].shift()}
      conservative={["public", <span>{value}</span>].shift()}
      holes={[, <span>{value}</span>].shift()}
      multiple={[<span>{value}</span>, <b>{value}</b>].shift()}
      scalar={[value].shift()}
    />
    <Client {...{ content: [<span>{value}</span>].shift() }} />
    <Client>{[<span>{value}</span>].shift()}</Client>
    <Client
      clean={["public", <span>safe</span>].shift()}
      empty={[].shift(() => <span>{value}</span>)}
      sparse={[, ,].shift()}
      callbackOnly={["public"].shift(() => <span>{value}</span>)}
      argumentOnly={["public"].shift(<span>{value}</span>)}
      extraOnly={["public"].shift(Boolean, null, <span>{value}</span>)}
      spreadOnly={["public"].shift(...[() => <span>{value}</span>])}
      storedFunction={[() => <span>{value}</span>].shift()}
      nestedFunction={[[() => <span>{value}</span>]].shift()}
      discarded={[(<span>{value}</span>, "public")].shift()}
      identifier={stored.shift()}
      custom={custom.shift(<span>{value}</span>)}
      dynamic={[<span>{value}</span>][method]()}
      template={[<span>{value}</span>][`shift`]()}
      computed={[<span>{value}</span>]["s" + "hift"]()}
      chained={[<span>{value}</span>].shift().shift()}
    />
  </>;
}
