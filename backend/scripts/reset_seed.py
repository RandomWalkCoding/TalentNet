from app.core.database import Base, SessionLocal, engine
from app.core.seed import seed_demo_data


def main() -> None:
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        seed_demo_data(db)
    print("TalentNet demo data reset complete.")


if __name__ == "__main__":
    main()
